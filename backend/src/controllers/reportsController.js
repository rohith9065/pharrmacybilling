import { Op, fn, col } from "sequelize";
import { Customer } from "../models/Customer.js";
import { Subscription } from "../models/Subscription.js";
import { Medicine } from "../models/Medicine.js";

/* =====================================================
   DASHBOARD SUMMARY
   ===================================================== */
export const getDashboardSummary = async (req, res) => {
  try {
    const totalCustomers = await Customer.count();

    const activeSubscriptions = await Subscription.count({
      where: { status: "Active" }
    });

    const revenueToday = await Subscription.sum("amount");

    const totalStock = await Medicine.sum("stock");

    res.json({
      revenueToday: revenueToday || 0,
      totalCustomers,
      activeSubscriptions,
      totalStock: totalStock || 0
    });
  } catch (err) {
    console.error("Dashboard summary error:", err);
    res.status(500).json({ error: err.message });
  }
};

/* =====================================================
   UPCOMING SUBSCRIPTION RENEWALS (NEXT 7 DAYS)
   ===================================================== */
export const getUpcomingRenewals = async (req, res) => {
  try {
    const now = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(now.getDate() + 7);

    const subs = await Subscription.findAll({
      where: {
        nextDelivery: {
          [Op.between]: [now, nextWeek]
        }
      },
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: ["id", "name"]
        }
      ],
      order: [["nextDelivery", "ASC"]]
    });

    const result = subs.map(s => ({
      id: s.id,
      customer: s.customer?.name || "Unknown",
      medicine: s.medicines.map(m => m.id).join(", "),
      renewalDate: s.nextDelivery,
      amount: s.amount,
      status: s.status
    }));

    res.json(result);
  } catch (err) {
    console.error("Upcoming renewals error:", err);
    res.status(500).json({ error: err.message });
  }
};

/* =====================================================
   TOP CUSTOMERS (BASED ON SUBSCRIPTIONS)
   ===================================================== */
export const getTopCustomers = async (req, res) => {
  try {
    const subs = await Subscription.findAll({
      attributes: [
        "customerId",
        [fn("SUM", col("amount")), "totalSpent"]
      ],
      group: ["customerId"],
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: ["name", "visits"]
        }
      ]
    });

    const result = subs
      .map(s => ({
        name: s.customer?.name || "Unknown",
        totalSpent: Number(s.get("totalSpent")),
        visits: s.customer?.visits || 0,
        subscriptions: 1
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent);

    res.json(result);
  } catch (err) {
    console.error("Top customers error:", err);
    res.status(500).json({ error: err.message });
  }
};

/* =====================================================
   MONTHLY REVENUE (FROM SUBSCRIPTIONS)
   ===================================================== */
export const getMonthlyRevenue = async (req, res) => {
  try {
    const revenue = await Subscription.findAll({
      attributes: [
        [fn("DATE_FORMAT", col("createdAt"), "%Y-%m"), "month"],
        [fn("SUM", col("amount")), "revenue"]
      ],
      group: ["month"],
      order: [[fn("DATE_FORMAT", col("createdAt"), "%Y-%m"), "ASC"]]
    });

    const result = revenue.map(r => ({
      month: r.get("month"),
      revenue: Number(r.get("revenue"))
    }));

    res.json(result);
  } catch (err) {
    console.error("Monthly revenue error:", err);
    res.status(500).json({ error: err.message });
  }
};
