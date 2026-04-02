import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { sequelize } from "./src/config/db.js";

// Routers
import customersRouter from "./src/routes/customers.js";
import medicinesRouter from "./src/routes/medicines.js";
import billingRouter from "./src/routes/billing.js";
import subscriptionsRouter from "./src/routes/subscriptions.js";
import reportsRouter from "./src/routes/reports.js";

// Middleware
import { errorHandler } from "./src/middleware/errorHandler.js";

dotenv.config();

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Routes ---
app.use("/api/customers", customersRouter);
app.use("/api/medicines", medicinesRouter);
app.use("/api/billing", billingRouter);
app.use("/api/subscriptions", subscriptionsRouter);
app.use("/api/reports", reportsRouter);

// --- Error Handler (must be last) ---
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

// --- Start Server ---
async function start() {
  try {
    await sequelize.authenticate();
    console.log("✅ DB connected");

    // Dev only (OK for your project)
    await sequelize.sync({ alter: true });
    console.log("✅ DB sync complete");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

start();
