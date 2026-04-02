import { DataTypes } from "sequelize"
import { sequelize } from "../config/db.js"
import { Customer } from "./Customer.js"

export const Subscription = sequelize.define("Subscription", {
  id: { 
    type: DataTypes.STRING, 
    primaryKey: true 
  },

  customerId: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },

  // FIXED: JSONB → JSON (MySQL does NOT support JSONB)
  medicines: { 
    type: DataTypes.JSON, 
    allowNull: false 
  },

  frequency: { 
    type: DataTypes.STRING, 
    allowNull: false 
  }, 

  nextDelivery: { 
    type: DataTypes.DATE, 
    allowNull: false 
  },

  status: { 
    type: DataTypes.STRING, 
    defaultValue: "Active" 
  },

  amount: { 
    type: DataTypes.FLOAT, 
    defaultValue: 0 
  }
})

Subscription.belongsTo(Customer, { 
  foreignKey: "customerId", 
  as: "customer" 
})
