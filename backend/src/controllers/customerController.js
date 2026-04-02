import { Customer } from "../models/Customer.js"

// GET all customers
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      order: [["createdAt", "DESC"]]
    })
    res.json(customers)
  } catch (err) {
    console.error("Get customers error:", err)
    res.status(500).json({ error: err.message })
  }
}

// GET single customer
export const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id)
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" })
    }
    res.json(customer)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// CREATE customer (ID auto-generated)
export const createCustomer = async (req, res) => {
  try {
    const payload = req.body
    payload.id = `CUST${Date.now()}`

    const customer = await Customer.create(payload)
    res.status(201).json(customer)
  } catch (err) {
    console.error("Create customer error:", err)
    res.status(400).json({ error: err.message })
  }
}

// UPDATE customer
export const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id)
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" })
    }
    await customer.update(req.body)
    res.json(customer)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// DELETE customer
export const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id)
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" })
    }
    await customer.destroy()
    res.json({ message: "Customer deleted" })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
