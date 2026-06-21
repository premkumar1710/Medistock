const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MaintenanceLog = sequelize.define('MaintenanceLog', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  equipment_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'equipment',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  service_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  technician_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  cost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  performed_by: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'maintenance_logs',
  timestamps: true,
  underscored: true
});

module.exports = MaintenanceLog;
