const express = require('express');
const router = express.Router();
const equipmentController = require('../controllers/equipmentController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');

// All authenticated roles can view equipment and maintenance logs
router.get('/', authenticateJWT, equipmentController.getEquipment);
router.get('/:id', authenticateJWT, equipmentController.getEquipmentById);
router.get('/:id/maintenance', authenticateJWT, equipmentController.getMaintenanceLogs);

// All authenticated roles can update equipment (e.g. Doctor reporting device broken)
router.put('/:id', authenticateJWT, equipmentController.updateEquipment);

// Only Admin and Inventory Manager can register equipment, delete equipment, or add service logs
router.post('/', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), equipmentController.createEquipment);
router.delete('/:id', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), equipmentController.deleteEquipment);
router.post('/:id/maintenance', authenticateJWT, authorizeRoles('Admin', 'Inventory Manager'), equipmentController.createMaintenanceLog);

module.exports = router;
