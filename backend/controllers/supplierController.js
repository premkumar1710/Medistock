const { Supplier } = require('../models');

// Get all suppliers
exports.getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.findAll({
      order: [['name', 'ASC']]
    });
    res.json(suppliers);
  } catch (error) {
    console.error('Fetch suppliers error:', error);
    res.status(500).json({ error: 'An error occurred while fetching suppliers.' });
  }
};

// Get supplier by ID
exports.getSupplierById = async (req, res) => {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found.' });
    }
    res.json(supplier);
  } catch (error) {
    console.error('Fetch supplier error:', error);
    res.status(500).json({ error: 'An error occurred while fetching supplier details.' });
  }
};

// Create new supplier
exports.createSupplier = async (req, res) => {
  try {
    const { name, contact_person, email, phone, rating, cost_efficiency_score } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Supplier name is required.' });
    }

    const supplier = await Supplier.create({
      name,
      contact_person: contact_person || null,
      email: email || null,
      phone: phone || null,
      rating: rating || 0.0,
      cost_efficiency_score: cost_efficiency_score || 0.0
    });

    res.status(201).json(supplier);
  } catch (error) {
    console.error('Create supplier error:', error);
    res.status(500).json({ error: 'An error occurred while creating the supplier.' });
  }
};

// Update supplier details
exports.updateSupplier = async (req, res) => {
  try {
    const { name, contact_person, email, phone, rating, cost_efficiency_score } = req.body;
    const supplier = await Supplier.findByPk(req.params.id);

    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found.' });
    }

    await supplier.update({
      name: name !== undefined ? name : supplier.name,
      contact_person: contact_person !== undefined ? contact_person : supplier.contact_person,
      email: email !== undefined ? email : supplier.email,
      phone: phone !== undefined ? phone : supplier.phone,
      rating: rating !== undefined ? rating : supplier.rating,
      cost_efficiency_score: cost_efficiency_score !== undefined ? cost_efficiency_score : supplier.cost_efficiency_score
    });

    res.json(supplier);
  } catch (error) {
    console.error('Update supplier error:', error);
    res.status(500).json({ error: 'An error occurred while updating the supplier.' });
  }
};

// Delete supplier
exports.deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByPk(req.params.id);

    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found.' });
    }

    await supplier.destroy();
    res.json({ message: 'Supplier deleted successfully.' });
  } catch (error) {
    console.error('Delete supplier error:', error);
    res.status(500).json({ error: 'An error occurred while deleting the supplier.' });
  }
};
