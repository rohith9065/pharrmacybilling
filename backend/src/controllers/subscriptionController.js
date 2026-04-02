import { Subscription } from "../models/Subscription.js"
import { Customer } from "../models/Customer.js"
import { Medicine } from "../models/Medicine.js"

/**
 * GET all subscriptions (WITH CUSTOMER DATA)
 */
export const getSubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.findAll({
      include: [
        {
          model: Customer,
          as: "customer",          // ✅ REQUIRED ALIAS FIX
          attributes: ["id", "name"]
        }
      ],
      order: [["createdAt", "DESC"]]
    })

    res.json(subs)
  } catch (err) {
    console.error("Get subscriptions error:", err)
    res.status(500).json({ error: err.message })
  }
}

/**
 * CREATE new subscription
 */
export const createSubscription = async (req, res) => {
  try {
    const { customerId, medicines, frequency } = req.body

    if (!customerId || !medicines || medicines.length === 0) {
      return res.status(400).json({ message: "Invalid subscription data" })
    }

    // Calculate next delivery date
    const days = parseInt(frequency)
    const nextDelivery = new Date()
    nextDelivery.setDate(nextDelivery.getDate() + days)

    // Calculate amount from medicine prices
    const medIds = medicines.map(m => m.id)
    const meds = await Medicine.findAll({ where: { id: medIds } })

    let amount = 0
    medicines.forEach(m => {
      const med = meds.find(x => x.id === m.id)
      if (med) {
        amount += med.price * m.qty
      }
    })

    const subscription = await Subscription.create({
      id: `SUB${Date.now()}`,
      customerId,
      medicines,
      frequency,
      nextDelivery,
      status: "Active",
      amount
    })

    res.status(201).json(subscription)
  } catch (err) {
    console.error("Create subscription error:", err)
    res.status(500).json({ error: err.message })
  }
}

/**
 * UPDATE subscription status (Pause / Resume)
 */
export const updateSubscriptionStatus = async (req, res) => {
  try {
    const sub = await Subscription.findByPk(req.params.id)

    if (!sub) {
      return res.status(404).json({ message: "Subscription not found" })
    }

    sub.status = req.body.status
    await sub.save()

    res.json(sub)
  } catch (err) {
    console.error("Update subscription status error:", err)
    res.status(500).json({ error: err.message })
  }
}
