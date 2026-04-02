import { DataTypes } from "sequelize"
import { sequelize } from "../config/db.js"
import { Invoice } from "./Invoice.js"
import { Medicine } from "./Medicine.js"

export const InvoiceItem = sequelize.define("InvoiceItem", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  invoiceId: { type: DataTypes.STRING, allowNull: false },
  medicineId: { type: DataTypes.STRING, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  price: { type: DataTypes.FLOAT, allowNull: false } // price at time of sale
})

InvoiceItem.belongsTo(Invoice, { foreignKey: "invoiceId", as: "invoice" })
InvoiceItem.belongsTo(Medicine, { foreignKey: "medicineId", as: "medicine" })
Invoice.hasMany(InvoiceItem, { foreignKey: "invoiceId", as: "items" })
