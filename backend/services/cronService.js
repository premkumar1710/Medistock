const cron = require('node-cron');
const { Op } = require('sequelize');
const { InventoryItem, Equipment, Alert } = require('../models');
const socketService = require('./socketService');

// Perform all alert checks
const runAlertChecks = async () => {
  console.log('Running automated inventory and equipment alert checks...');
  try {
    const alertsCreated = [];

    // 1. Check Low Stock Items (programmatic scan for cross-dialect compatibility)
    // Helper since SQLite and Postgres might require slightly different operations,
    // let's do a programmatic comparison or use Sequelize.literal/Op.col
    // Actually, we can fetch all and check, or use Op.col. Let's do Op.col.
    // Wait, let's just fetch items where quantity <= reorder_level
    const items = await InventoryItem.findAll();
    for (const item of items) {
      if (item.quantity <= item.reorder_level) {
        const message = `Low Stock: Item '${item.name}' (SKU: ${item.SKU}) has ${item.quantity} units left (Reorder level: ${item.reorder_level}).`;
        
        // Check if an unread alert for this already exists
        const exists = await Alert.findOne({
          where: {
            type: 'Low Stock',
            message: message,
            status: 'Unread'
          }
        });

        if (!exists) {
          const alert = await Alert.create({
            type: 'Low Stock',
            message: message,
            status: 'Unread'
          });
          socketService.broadcastAlert(alert);
          alertsCreated.push(alert);
        }
      }
    }

    // 2. Check Expiring Items (within 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const todayStr = new Date().toISOString().split('T')[0];
    const targetDateStr = thirtyDaysFromNow.toISOString().split('T')[0];

    const expiringItems = await InventoryItem.findAll({
      where: {
        expiry_date: {
          [Op.between]: [todayStr, targetDateStr]
        }
      }
    });

    for (const item of expiringItems) {
      const message = `Expiry Alert: Item '${item.name}' (SKU: ${item.SKU}) will expire on ${item.expiry_date}.`;
      
      const exists = await Alert.findOne({
        where: {
          type: 'Expiry',
          message: message,
          status: 'Unread'
        }
      });

      if (!exists) {
        const alert = await Alert.create({
          type: 'Expiry',
          message: message,
          status: 'Unread'
        });
        socketService.broadcastAlert(alert);
        alertsCreated.push(alert);
      }
    }

    // 3. Check Equipment Needing Service (within 7 days)
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    const serviceTargetStr = sevenDaysFromNow.toISOString().split('T')[0];

    const serviceDueEquipment = await Equipment.findAll({
      where: {
        next_service_date: {
          [Op.between]: [todayStr, serviceTargetStr]
        },
        status: {
          [Op.ne]: 'Retired'
        }
      }
    });

    for (const eq of serviceDueEquipment) {
      const message = `Maintenance Due: Equipment '${eq.name}' (Serial: ${eq.serial_number}) is due for service on ${eq.next_service_date}.`;
      
      const exists = await Alert.findOne({
        where: {
          type: 'Maintenance',
          message: message,
          status: 'Unread'
        }
      });

      if (!exists) {
        const alert = await Alert.create({
          type: 'Maintenance',
          message: message,
          status: 'Unread'
        });
        socketService.broadcastAlert(alert);
        alertsCreated.push(alert);
      }
    }

    if (alertsCreated.length > 0) {
      console.log(`Alert checks completed. Created ${alertsCreated.length} new alert(s).`);
    } else {
      console.log('Alert checks completed. No new alerts.');
    }
  } catch (error) {
    console.error('Error running alert checks:', error);
  }
};

// Start scheduled jobs
const startCronJobs = () => {
  // Run daily at midnight
  cron.schedule('0 0 * * *', () => {
    runAlertChecks();
  });
  console.log('Cron jobs scheduled successfully.');
};

module.exports = {
  startCronJobs,
  runAlertChecks
};
