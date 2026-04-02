import { sequelize } from "../config/db.js"
import { Invoice } from "../models/Invoice.js"
import { InvoiceItem } from "../models/InvoiceItem.js"
import { Customer } from "../models/Customer.js"
import { Medicine } from "../models/Medicine.js"

export const createInvoice = async (req, res) => {
  const t = await sequelize.transaction()

  try {
    const { id, customerId, items } = req.body

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Items required" })
    }

    const medIds = items.map(i => i.medicineId)
    const meds = await Medicine.findAll({ where: { id: medIds }, transaction: t })

    // stock check
    for (const it of items) {
      const med = meds.find(m => m.id === it.medicineId)
      if (!med || med.stock < it.quantity) {
        await t.rollback()
        return res.status(400).json({ error: `Insufficient stock for ${med?.name}` })
      }
    }

    // calculate total
    let total = 0
    for (const it of items) {
      const med = meds.find(m => m.id === it.medicineId)
      total += med.price * it.quantity
      med.stock -= it.quantity
      await med.save({ transaction: t })
    }

    const invoice = await Invoice.create(
      { id, customerId, total },
      { transaction: t }
    )

    for (const it of items) {
      const med = meds.find(m => m.id === it.medicineId)
      await InvoiceItem.create({
        invoiceId: invoice.id,
        medicineId: med.id,
        quantity: it.quantity,
        price: med.price
      }, { transaction: t })
    }

    // update customer
    if (customerId) {
      const c = await Customer.findByPk(customerId, { transaction: t })
      if (c) {
        c.totalSpent += total
        c.visits += 1
        await c.save({ transaction: t })
      }
    }

    await t.commit()

    const invoiceFull = await Invoice.findByPk(invoice.id, {
      include: [{ model: InvoiceItem, as: "items" }]
    })

    res.status(201).json(invoiceFull)

  } catch (err) {
    await t.rollback()
    res.status(500).json({ error: err.message })
  }
}

export const getInvoices = async (req, res) => {
  const inv = await Invoice.findAll({ include: ["items"] })
  res.json(inv)
}

export const getInvoiceById = async (req, res) => {
  const inv = await Invoice.findByPk(req.params.id, { include: ["items"] })
  if (!inv) return res.status(404).json({ message: "Not found" })
  res.json(inv)
}
