const { InventoryItem, Supplier, Alert } = require('../models');
const { Op } = require('sequelize');
const socketService = require('../services/socketService');

// Get all inventory items with search & filters
exports.getItems = async (req, res) => {
  try {
    const { search, category, lowStock } = req.query;
    let whereClause = {};

    if (search) {
      whereClause.name = { [Op.like]: `%${search}%` };
    }

    if (category) {
      whereClause.category = category;
    }

    // Fetch items
    let items = await InventoryItem.findAll({
      where: whereClause,
      include: [
        {
          model: Supplier,
          as: 'supplier',
          attributes: ['id', 'name']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Programmatic filtering for low stock (since it compares quantity to reorder_level)
    if (lowStock === 'true') {
      items = items.filter(item => item.quantity <= item.reorder_level);
    }

    res.json(items);
  } catch (error) {
    console.error('Fetch inventory items error:', error);
    res.status(500).json({ error: 'An error occurred while fetching inventory items.' });
  }
};

// Get single inventory item
exports.getItemById = async (req, res) => {
  try {
    const item = await InventoryItem.findByPk(req.params.id, {
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name'] }]
    });

    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found.' });
    }

    res.json(item);
  } catch (error) {
    console.error('Fetch single item error:', error);
    res.status(500).json({ error: 'An error occurred fetching inventory item details.' });
  }
};

// Create new inventory item
exports.createItem = async (req, res) => {
  try {
    const { name, SKU, category, quantity, reorder_level, expiry_date, supplier_id } = req.body;

    if (!name || !SKU || !category) {
      return res.status(400).json({ error: 'Name, SKU, and category are required.' });
    }

    // Check SKU uniqueness
    const existingItem = await InventoryItem.findOne({ where: { SKU } });
    if (existingItem) {
      return res.status(400).json({ error: `SKU '${SKU}' is already assigned to another item.` });
    }

    const newItem = await InventoryItem.create({
      name,
      SKU,
      category,
      quantity: quantity || 0,
      reorder_level: reorder_level || 10,
      expiry_date: expiry_date || null,
      supplier_id: supplier_id || null
    });

    // Check low stock condition immediately
    if (newItem.quantity <= newItem.reorder_level) {
      const message = `Low Stock: Item '${newItem.name}' (SKU: ${newItem.SKU}) has ${newItem.quantity} units left (Reorder level: ${newItem.reorder_level}).`;
      
      const alert = await Alert.create({
        type: 'Low Stock',
        message: message,
        status: 'Unread'
      });

      socketService.broadcastAlert(alert);
    }

    // Return item with supplier details populated
    const createdItem = await InventoryItem.findByPk(newItem.id, {
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name'] }]
    });

    res.status(201).json(createdItem);
  } catch (error) {
    console.error('Create inventory item error:', error);
    res.status(500).json({ error: 'An error occurred while creating the inventory item.' });
  }
};

// Update inventory item
exports.updateItem = async (req, res) => {
  try {
    const { name, SKU, category, quantity, reorder_level, expiry_date, supplier_id } = req.body;
    const item = await InventoryItem.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found.' });
    }

    // Validate SKU uniqueness if changing SKU
    if (SKU && SKU !== item.SKU) {
      const skuExists = await InventoryItem.findOne({ where: { SKU } });
      if (skuExists) {
        return res.status(400).json({ error: `SKU '${SKU}' is already in use by another item.` });
      }
    }

    await item.update({
      name: name !== undefined ? name : item.name,
      SKU: SKU !== undefined ? SKU : item.SKU,
      category: category !== undefined ? category : item.category,
      quantity: quantity !== undefined ? quantity : item.quantity,
      reorder_level: reorder_level !== undefined ? reorder_level : item.reorder_level,
      expiry_date: expiry_date !== undefined ? expiry_date : item.expiry_date,
      supplier_id: supplier_id !== undefined ? supplier_id : item.supplier_id
    });

    // Check stock level after update. If low, create alert
    if (item.quantity <= item.reorder_level) {
      const message = `Low Stock: Item '${item.name}' (SKU: ${item.SKU}) has ${item.quantity} units left (Reorder level: ${item.reorder_level}).`;
      
      // Only create if there isn't an identical unread alert
      const alertExists = await Alert.findOne({
        where: { type: 'Low Stock', message, status: 'Unread' }
      });

      if (!alertExists) {
        const alert = await Alert.create({
          type: 'Low Stock',
          message,
          status: 'Unread'
        });
        socketService.broadcastAlert(alert);
      }
    }

    const updatedItem = await InventoryItem.findByPk(item.id, {
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name'] }]
    });

    res.json(updatedItem);
  } catch (error) {
    console.error('Update inventory item error:', error);
    res.status(500).json({ error: 'An error occurred while updating the inventory item.' });
  }
};

// Delete inventory item
exports.deleteItem = async (req, res) => {
  try {
    const item = await InventoryItem.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found.' });
    }

    await item.destroy();
    res.json({ message: 'Inventory item deleted successfully.' });
  } catch (error) {
    console.error('Delete inventory item error:', error);
    res.status(500).json({ error: 'An error occurred while deleting the inventory item.' });
  }
};
