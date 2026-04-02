import express from "express"
import { Invoice } from "../models/Invoice.js"
import { InvoiceItem } from "../models/InvoiceItem.js"
import { Medicine } from "../models/Medicine.js"
import { Customer } from "../models/Customer.js"
import { sequelize } from "../config/db.js"

const router = express.Router()

/**
 * Create invoice
 * body:
 * {
 *   id?: "INVxxx",
 *   customerId?: "CUST001",
 *   items: [{ medicineId, quantity }]
 * }
 */
router.post("/create", async (req, res) => {
  const t = await sequelize.transaction()
  try {
    const { id, customerId, items } = req.body
    if (!items || !Array.isArray(items) || items.length === 0) {
      await t.rollback()
      return res.status(400).json({ error: "items required" })
    }

    // fetch medicines and check stock
    const medicineIds = items.map(i => i.medicineId)
    const meds = await Medicine.findAll({ where: { id: medicineIds }, transaction: t })

    // ensure all meds found
    if (meds.length !== medicineIds.length) {
      await t.rollback()
      return res.status(400).json({ error: "one or more medicines not found" })
    }

    // verify stock
    for (const it of items) {
      const med = meds.find(m => m.id === it.medicineId)
      if (!med) continue
      if (med.stock < it.quantity) {
        await t.rollback()
        return res.status(400).json({ error: `Insufficient stock for ${med.name}` })
      }
    }

    // calculate totals and reduce stock
    let total = 0
    for (const it of items) {
      const med = meds.find(m => m.id === it.medicineId)
      const price = med.price || 0
      total += price * it.quantity
      med.stock = med.stock - it.quantity
      await med.save({ transaction: t })
    }

    const invoiceId = id || `INV${Date.now()}`
    const invoice = await Invoice.create({ id: invoiceId, customerId, total }, { transaction: t })

    // create invoice items
    for (const it of items) {
      const med = meds.find(m => m.id === it.medicineId)
      await InvoiceItem.create({
        invoiceId: invoice.id,
        medicineId: med.id,
        quantity: it.quantity,
        price: med.price
      }, { transaction: t })
    }

    // update customer totalSpent & visits if exists
    if (customerId) {
      const cust = await Customer.findByPk(customerId, { transaction: t })
      if (cust) {
        cust.totalSpent = (cust.totalSpent || 0) + total
        cust.visits = (cust.visits || 0) + 1
        await cust.save({ transaction: t })
      }
    }

    await t.commit()
    const result = await Invoice.findByPk(invoice.id, { include: [{ model: InvoiceItem, as: "items" }] })
    res.status(201).json(result)
  } catch (err) {
    await t.rollback()
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// list invoices
router.get("/", async (req, res) => {
  const invoices = await Invoice.findAll({ include: [{ model: InvoiceItem, as: "items" }] })
  res.json(invoices)
})

router.get("/:id", async (req, res) => {
  const inv = await Invoice.findByPk(req.params.id, { include: [{ model: InvoiceItem, as: "items" }] })
  if (!inv) return res.status(404).json({ message: "Not found" })
  res.json(inv)
})

export default router
