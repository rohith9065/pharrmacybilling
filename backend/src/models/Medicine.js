import { DataTypes } from "sequelize"
import { sequelize } from "../config/db.js"

export const Medicine = sequelize.define("Medicine", {
  id: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  minStock: { type: DataTypes.INTEGER, defaultValue: 0 },
  price: { type: DataTypes.FLOAT, defaultValue: 0 },
  category: { type: DataTypes.STRING },
  expiryDate: { type: DataTypes.DATE }
})
