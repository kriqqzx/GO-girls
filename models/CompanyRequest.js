const { DataTypes } = require('sequelize');
const { sequelize } = require('../db/database');

const CompanyRequest = sequelize.define(
  'CompanyRequest',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
    },
    interests: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    contactPreference: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'contact_preference',
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending',
    },
  },
  {
    tableName: 'company_requests',
    timestamps: true,
  }
);

module.exports = CompanyRequest;
