import express from "express"
import {
  getSubscriptions,
  createSubscription,
  updateSubscriptionStatus
} from "../controllers/subscriptionController.js"

const router = express.Router()

router.get("/", getSubscriptions)
router.post("/", createSubscription)
router.put("/:id/status", updateSubscriptionStatus)

export default router
