const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');

// All authenticated users can view inventory
router.get('/', authenticateJWT, inventoryController.getItems);
router.get('/:id', authenticateJWT, inventoryController.getItemById);

// Only Admin and Inventory Managers can modify inventory
router.post('/', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), inventoryController.createItem);
router.put('/:id', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), inventoryController.updateItem);
router.delete('/:id', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), inventoryController.deleteItem);

module.exports = router;
