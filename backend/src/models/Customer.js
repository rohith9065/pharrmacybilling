import { DataTypes } from "sequelize"
import { sequelize } from "../config/db.js"

export const Customer = sequelize.define("Customer", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  name: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: true },
  email: { type: DataTypes.STRING, allowNull: true },
  address: { type: DataTypes.TEXT, allowNull: true },
  visits: { type: DataTypes.INTEGER, defaultValue: 0 },
  totalSpent: { type: DataTypes.FLOAT, defaultValue: 0 }
})
