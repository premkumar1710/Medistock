const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Equipment = sequelize.define('Equipment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  serial_number: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  department: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('Operational', 'Under Maintenance', 'Retired'),
    allowNull: false,
    defaultValue: 'Operational'
  },
  purchase_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  next_service_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  }
}, {
  tableName: 'equipment',
  timestamps: true,
  underscored: true
});

module.exports = Equipment;
