const sequelize = require('../config/database');
const User = require('./User');
const Supplier = require('./Supplier');
const InventoryItem = require('./InventoryItem');
const Equipment = require('./Equipment');
const MaintenanceLog = require('./MaintenanceLog');
const Alert = require('./Alert');

// Associations
Supplier.hasMany(InventoryItem, {
  foreignKey: 'supplier_id',
  as: 'inventoryItems',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE'
});

InventoryItem.belongsTo(Supplier, {
  foreignKey: 'supplier_id',
  as: 'supplier'
});

Equipment.hasMany(MaintenanceLog, {
  foreignKey: 'equipment_id',
  as: 'maintenanceLogs',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

MaintenanceLog.belongsTo(Equipment, {
  foreignKey: 'equipment_id',
  as: 'equipment'
});

module.exports = {
  sequelize,
  User,
  Supplier,
  InventoryItem,
  Equipment,
  MaintenanceLog,
  Alert
};
