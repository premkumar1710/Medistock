const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');

// All logged-in users can view and clear alerts
router.get('/', authenticateJWT, alertController.getUnreadAlerts);
router.put('/:id/read', authenticateJWT, alertController.markAsRead);
router.post('/mark-all-read', authenticateJWT, alertController.markAllRead);

// Only Admin & Inventory Managers can manually trigger an alert check sweep
router.post('/trigger-check', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), alertController.triggerCheck);

module.exports = router;
