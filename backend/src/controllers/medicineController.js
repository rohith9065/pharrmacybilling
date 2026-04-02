import { Medicine } from "../models/Medicine.js"

export const getMedicines = async (req, res) => {
  const meds = await Medicine.findAll()
  res.json(meds)
}

export const getMedicineById = async (req, res) => {
  const med = await Medicine.findByPk(req.params.id)
  if (!med) return res.status(404).json({ message: "Not found" })
  res.json(med)
}

export const createMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body)
    res.status(201).json(medicine)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
}

export const updateMedicine = async (req, res) => {
  const med = await Medicine.findByPk(req.params.id)
  if (!med) return res.status(404).json({ message: "Not found" })

  await med.update(req.body)
  res.json(med)
}

export const updateStock = async (req, res) => {
  const med = await Medicine.findByPk(req.params.id)
  if (!med) return res.status(404).json({ message: "Not found" })

  const { delta } = req.body
  med.stock = Math.max(0, med.stock + Number(delta || 0))
  await med.save()

  res.json(med)
}

export const deleteMedicine = async (req, res) => {
  const med = await Medicine.findByPk(req.params.id)
  if (!med) return res.status(404).json({ message: "Not found" })

  await med.destroy()
  res.json({ message: "deleted" })
}
