const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticateJWT } = require('../middleware/authMiddleware');

// All authenticated roles can view analytics charts and summaries
router.get('/summary', authenticateJWT, analyticsController.getSummary);
router.get('/monthly-usage', authenticateJWT, analyticsController.getMonthlyUsage);
router.get('/department-consumption', authenticateJWT, analyticsController.getDepartmentConsumption);
router.get('/supplier-costs', authenticateJWT, analyticsController.getSupplierCosts);
router.get('/inventory-trends', authenticateJWT, analyticsController.getInventoryTrends);

module.exports = router;
