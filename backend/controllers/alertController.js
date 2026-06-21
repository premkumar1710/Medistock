const { Alert } = require('../models');
const cronService = require('../services/cronService');

// Get all unread alerts
exports.getUnreadAlerts = async (req, res) => {
  try {
    const alerts = await Alert.findAll({
      where: { status: 'Unread' },
      order: [['created_at', 'DESC']]
    });
    res.json(alerts);
  } catch (error) {
    console.error('Fetch alerts error:', error);
    res.status(500).json({ error: 'An error occurred while fetching alerts.' });
  }
};

// Mark alert as read
exports.markAsRead = async (req, res) => {
  try {
    const alert = await Alert.findByPk(req.params.id);
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found.' });
    }

    await alert.update({ status: 'Read' });
    res.json(alert);
  } catch (error) {
    console.error('Mark alert read error:', error);
    res.status(500).json({ error: 'An error occurred while updating alert status.' });
  }
};

// Mark all unread alerts as read
exports.markAllRead = async (req, res) => {
  try {
    await Alert.update(
      { status: 'Read' },
      { where: { status: 'Unread' } }
    );
    res.json({ message: 'All alerts marked as read successfully.' });
  } catch (error) {
    console.error('Mark all read error:', error);
    res.status(500).json({ error: 'An error occurred while clearing alerts.' });
  }
};

// Manually trigger alert checks (primarily for demo / verification purposes)
exports.triggerCheck = async (req, res) => {
  try {
    await cronService.runAlertChecks();
    
    // Fetch and return the updated unread alerts
    const alerts = await Alert.findAll({
      where: { status: 'Unread' },
      order: [['created_at', 'DESC']]
    });
    
    res.json({
      message: 'Alert sweep triggered and completed successfully.',
      alerts
    });
  } catch (error) {
    console.error('Manual trigger check error:', error);
    res.status(500).json({ error: 'An error occurred during manual alert checks.' });
  }
};
