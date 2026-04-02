import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import { Customer } from "./Customer.js";

export const Billing = sequelize.define("Billing", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  customerId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  items: {
    type: DataTypes.JSON, // array of { medicineId, quantity, price }
    allowNull: false
  },
  subtotal: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  discount: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  tax: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  total: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  }
});

// Relations
Billing.belongsTo(Customer, { foreignKey: "customerId", as: "customer" });
