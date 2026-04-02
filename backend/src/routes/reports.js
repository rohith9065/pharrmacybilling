import express from "express"
import {
  getDashboardSummary,
  getUpcomingRenewals,
  getTopCustomers,
  getMonthlyRevenue
} from "../controllers/reportsController.js"

const router = express.Router()

router.get("/dashboard-summary", getDashboardSummary)
router.get("/upcoming-renewals", getUpcomingRenewals)
router.get("/top-customers", getTopCustomers)
router.get("/monthly-revenue", getMonthlyRevenue)

export default router
