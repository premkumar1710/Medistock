const { Equipment, MaintenanceLog, Alert } = require('../models');
const socketService = require('../services/socketService');

// Get all equipment
exports.getEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findAll({
      include: [
        {
          model: MaintenanceLog,
          as: 'maintenanceLogs',
          attributes: ['id', 'service_date', 'cost']
        }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json(equipment);
  } catch (error) {
    console.error('Fetch equipment error:', error);
    res.status(500).json({ error: 'An error occurred while fetching equipment.' });
  }
};

// Get single equipment by ID (with full maintenance logs)
exports.getEquipmentById = async (req, res) => {
  try {
    const eq = await Equipment.findByPk(req.params.id, {
      include: [
        {
          model: MaintenanceLog,
          as: 'maintenanceLogs'
        }
      ],
      order: [[{ model: MaintenanceLog, as: 'maintenanceLogs' }, 'service_date', 'DESC']]
    });

    if (!eq) {
      return res.status(404).json({ error: 'Equipment not found.' });
    }

    res.json(eq);
  } catch (error) {
    console.error('Fetch equipment detail error:', error);
    res.status(500).json({ error: 'An error occurred while fetching equipment details.' });
  }
};

// Register new equipment
exports.createEquipment = async (req, res) => {
  try {
    const { name, serial_number, department, status, purchase_date, next_service_date } = req.body;

    if (!name || !serial_number || !department) {
      return res.status(400).json({ error: 'Name, serial number, and department are required.' });
    }

    // Check serial number uniqueness
    const existing = await Equipment.findOne({ where: { serial_number } });
    if (existing) {
      return res.status(400).json({ error: `Equipment with serial number '${serial_number}' is already registered.` });
    }

    const eq = await Equipment.create({
      name,
      serial_number,
      department,
      status: status || 'Operational',
      purchase_date: purchase_date || null,
      next_service_date: next_service_date || null
    });

    res.status(201).json(eq);
  } catch (error) {
    console.error('Create equipment error:', error);
    res.status(500).json({ error: 'An error occurred while registering the equipment.' });
  }
};

// Update equipment details or status
exports.updateEquipment = async (req, res) => {
  try {
    const { name, serial_number, department, status, purchase_date, next_service_date } = req.body;
    const eq = await Equipment.findByPk(req.params.id);

    if (!eq) {
      return res.status(404).json({ error: 'Equipment not found.' });
    }

    // Validate serial number uniqueness
    if (serial_number && serial_number !== eq.serial_number) {
      const serialExists = await Equipment.findOne({ where: { serial_number } });
      if (serialExists) {
        return res.status(400).json({ error: `Serial number '${serial_number}' is already registered.` });
      }
    }

    await eq.update({
      name: name !== undefined ? name : eq.name,
      serial_number: serial_number !== undefined ? serial_number : eq.serial_number,
      department: department !== undefined ? department : eq.department,
      status: status !== undefined ? status : eq.status,
      purchase_date: purchase_date !== undefined ? purchase_date : eq.purchase_date,
      next_service_date: next_service_date !== undefined ? next_service_date : eq.next_service_date
    });

    res.json(eq);
  } catch (error) {
    console.error('Update equipment error:', error);
    res.status(500).json({ error: 'An error occurred while updating the equipment.' });
  }
};

// Delete equipment
exports.deleteEquipment = async (req, res) => {
  try {
    const eq = await Equipment.findByPk(req.params.id);

    if (!eq) {
      return res.status(404).json({ error: 'Equipment not found.' });
    }

    await eq.destroy();
    res.json({ message: 'Equipment deleted successfully.' });
  } catch (error) {
    console.error('Delete equipment error:', error);
    res.status(500).json({ error: 'An error occurred while deleting the equipment.' });
  }
};

// Create a maintenance log entry for an equipment
exports.createMaintenanceLog = async (req, res) => {
  try {
    const { service_date, technician_notes, cost, performed_by, next_service_date, updated_status } = req.body;
    const equipment_id = req.params.id;

    if (!service_date || !performed_by) {
      return res.status(400).json({ error: 'Service date and technician name (performed_by) are required.' });
    }

    const eq = await Equipment.findByPk(equipment_id);
    if (!eq) {
      return res.status(404).json({ error: 'Equipment not found.' });
    }

    // Create log
    const log = await MaintenanceLog.create({
      equipment_id,
      service_date,
      technician_notes: technician_notes || '',
      cost: cost || 0.00,
      performed_by
    });

    // Update equipment next service date and status if provided
    const updatePayload = {};
    if (next_service_date) {
      updatePayload.next_service_date = next_service_date;
    }
    if (updated_status) {
      updatePayload.status = updated_status;
    }

    if (Object.keys(updatePayload).length > 0) {
      await eq.update(updatePayload);
    }

    res.status(201).json({ log, equipment: eq });
  } catch (error) {
    console.error('Create maintenance log error:', error);
    res.status(500).json({ error: 'An error occurred while recording the maintenance event.' });
  }
};

// Get maintenance logs for specific equipment
exports.getMaintenanceLogs = async (req, res) => {
  try {
    const logs = await MaintenanceLog.findAll({
      where: { equipment_id: req.params.id },
      order: [['service_date', 'DESC']]
    });
    res.json(logs);
  } catch (error) {
    console.error('Fetch logs error:', error);
    res.status(500).json({ error: 'An error occurred while fetching maintenance logs.' });
  }
};
