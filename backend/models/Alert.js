const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Alert = sequelize.define('Alert', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  type: {
    type: DataTypes.ENUM('Low Stock', 'Maintenance', 'Expiry'),
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('Unread', 'Read'),
    allowNull: false,
    defaultValue: 'Unread'
  }
}, {
  tableName: 'alerts',
  timestamps: true,
  underscored: true
});

module.exports = Alert;
