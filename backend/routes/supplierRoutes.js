const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');

// All authenticated users can view suppliers
router.get('/', authenticateJWT, supplierController.getSuppliers);
router.get('/:id', authenticateJWT, supplierController.getSupplierById);

// Only Admin and Inventory Managers can modify suppliers
router.post('/', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), supplierController.createSupplier);
router.put('/:id', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), supplierController.updateSupplier);
router.delete('/:id', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), supplierController.deleteSupplier);

module.exports = router;
