import express from "express"
import { Medicine } from "../models/Medicine.js"

const router = express.Router()

// --------------------------------------------------
// GET all medicines
// --------------------------------------------------
router.get("/", async (req, res) => {
  const meds = await Medicine.findAll()
  res.json(meds)
})

// --------------------------------------------------
// GET one medicine
// --------------------------------------------------
router.get("/:id", async (req, res) => {
  const med = await Medicine.findByPk(req.params.id)
  if (!med) return res.status(404).json({ message: "Not found" })
  res.json(med)
})

// --------------------------------------------------
// ADD medicine
// --------------------------------------------------
router.post("/", async (req, res) => {
  try {
    const payload = req.body

    payload.id = `MED${Date.now()}`

    if (!payload.expiryDate) {
      payload.expiryDate = null
    }

    const med = await Medicine.create(payload)
    res.status(201).json(med)
  } catch (err) {
    console.error("Add medicine error:", err)
    res.status(400).json({ error: err.message })
  }
})

// --------------------------------------------------
// UPDATE medicine
// --------------------------------------------------
router.put("/:id", async (req, res) => {
  const med = await Medicine.findByPk(req.params.id)
  if (!med) return res.status(404).json({ message: "Not found" })

  await med.update(req.body)
  res.json(med)
})

// --------------------------------------------------
// UPDATE stock
// --------------------------------------------------
router.patch("/:id/stock", async (req, res) => {
  const { delta } = req.body
  const med = await Medicine.findByPk(req.params.id)
  if (!med) return res.status(404).json({ message: "Not found" })

  med.stock = Math.max(0, med.stock + Number(delta))
  await med.save()
  res.json(med)
})

// --------------------------------------------------
// DELETE medicine
// --------------------------------------------------
router.delete("/:id", async (req, res) => {
  const med = await Medicine.findByPk(req.params.id)
  if (!med) return res.status(404).json({ message: "Not found" })

  await med.destroy()
  res.json({ message: "deleted" })
})

/* ==================================================
   ✅ QR CODE MEDICINE INFO ROUTE (ADDED ONLY)
   Used when scanning QR from invoice PDF
   ================================================== */
router.get("/medicine-info/:id", async (req, res) => {
  const med = await Medicine.findByPk(req.params.id)

  if (!med) {
    return res.status(404).send("Medicine not found")
  }

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${med.name}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 16px;
          background: #f9fafb;
        }
        h1 {
          color: #2563eb;
        }
        .box {
          background: white;
          padding: 14px;
          margin-bottom: 12px;
          border-radius: 8px;
          box-shadow: 0 0 5px rgba(0,0,0,0.1);
        }
      </style>
    </head>
    <body>
      <h1>${med.name}</h1>

      <div class="box">
        <b>Description:</b><br>
        ${med.description || "Not available"}
      </div>

      <div class="box">
        <b>Dosage:</b><br>
        ${med.dosage || "As prescribed by doctor"}
      </div>

      <div class="box">
        <b>Usage Instructions:</b><br>
        ${med.usageInstructions || "Follow medical advice"}
      </div>

      <div class="box">
        <b>Side Effects:</b><br>
        ${med.sideEffects || "No common side effects"}
      </div>

      <div class="box">
        <b>Safety Warnings:</b><br>
        ${med.safetyWarnings || "Consult doctor if unsure"}
      </div>

      <p style="color:red;">
        <b>Note:</b> This information is for guidance only.
      </p>
    </body>
    </html>
  `)
})

// --------------------------------------------------
export default router
