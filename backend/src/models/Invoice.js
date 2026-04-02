import { DataTypes } from "sequelize"
import { sequelize } from "../config/db.js"
import { Customer } from "./Customer.js"

export const Invoice = sequelize.define("Invoice", {
  id: { type: DataTypes.STRING, primaryKey: true },
  customerId: { type: DataTypes.STRING, allowNull: true },
  total: { type: DataTypes.FLOAT, allowNull: false },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
})

Invoice.belongsTo(Customer, { foreignKey: "customerId", as: "customer" })
