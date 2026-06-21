const express = require('express');
const http = require('http');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const config = require('./config/config');
const { sequelize, User, Supplier, InventoryItem, Equipment, MaintenanceLog } = require('./models');
const socketService = require('./services/socketService');
const cronService = require('./services/cronService');

// Import routes
const authRoutes = require('./routes/authRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');
const alertRoutes = require('./routes/alertRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const server = http.createServer(app);

// Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/analytics', analyticsRoutes);

// Simple health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', environment: config.NODE_ENV, timestamp: new Date() });
});

// Seed data function to populate DB on startup if empty
const seedDatabase = async () => {
  try {
    const userCount = await User.count();
    if (userCount === 0) {
      console.log('Seeding default database records...');

      // 1. Seed Users (passwords hashed)
      const salt = await bcrypt.genSalt(10);
      const adminHash = await bcrypt.hash('adminpassword', salt);
      const managerHash = await bcrypt.hash('managerpassword', salt);
      const staffHash = await bcrypt.hash('doctorpassword', salt);

      await User.bulkCreate([
        { name: 'Dr. Sarah Connor (Admin)', email: 'admin@medistock.com', password_hash: adminHash, role: 'Admin' },
        { name: 'John Doe (Inventory Manager)', email: 'manager@medistock.com', password_hash: managerHash, role: 'Inventory Manager' },
        { name: 'Dr. James Smith (Staff)', email: 'doctor@medistock.com', password_hash: staffHash, role: 'Doctor/Staff' }
      ]);

      // 2. Seed Suppliers
      const suppliers = await Supplier.bulkCreate([
        { name: 'Medline Industries', contact_person: 'Robert Vance', email: 'vance@medline.com', phone: '1-800-555-0199', rating: 4.8, cost_efficiency_score: 85.00 },
        { name: 'Baxter International', contact_person: 'Alice Geller', email: 'alice@baxter.com', phone: '1-800-555-0150', rating: 4.2, cost_efficiency_score: 78.00 },
        { name: 'McKesson Corp', contact_person: 'Bruce Wayne', email: 'bruce@mckesson.com', phone: '1-800-555-0100', rating: 4.9, cost_efficiency_score: 92.00 }
      ]);

      const medline = suppliers[0];
      const baxter = suppliers[1];
      const mckesson = suppliers[2];

      // 3. Seed Inventory Items
      // Note: Today is 2026-06-20 (from system settings)
      // Expiry within 30 days (before July 20, 2026) -> item 3
      // Low stock (quantity <= reorder_level) -> items 1 and 3
      await InventoryItem.bulkCreate([
        { name: 'Surgical Pack (Disposable)', SKU: 'SP-DISP-001', category: 'Surgical Supplies', quantity: 12, reorder_level: 20, expiry_date: '2026-12-15', supplier_id: medline.id },
        { name: 'Syringes 5ml with Needle', SKU: 'SYR-5ML-200', category: 'Consumables', quantity: 500, reorder_level: 100, expiry_date: '2028-01-30', supplier_id: baxter.id },
        { name: 'N95 Respirator Masks', SKU: 'N95-RESP-022', category: 'PPE Kits', quantity: 8, reorder_level: 30, expiry_date: '2026-07-10', supplier_id: mckesson.id },
        { name: 'Defibrillator Electrode Pads', SKU: 'DEP-PAD-993', category: 'Emergency Supplies', quantity: 45, reorder_level: 20, expiry_date: '2026-10-05', supplier_id: medline.id }
      ]);

      // 4. Seed Equipment
      // Maintenance within 7 days (before June 27, 2026) -> equipment 1
      const equipment = await Equipment.bulkCreate([
        { name: 'Ventilator V-500', serial_number: 'VENT-500-993', department: 'ICU', status: 'Operational', purchase_date: '2024-05-10', next_service_date: '2026-06-25' },
        { name: 'Defibrillator Lifepak 15', serial_number: 'DEFIB-15-882', department: 'Emergency Room', status: 'Operational', purchase_date: '2025-01-15', next_service_date: '2026-11-12' },
        { name: 'MRI Scanner Signa 3T', serial_number: 'MRI-SIG-001', department: 'Radiology', status: 'Under Maintenance', purchase_date: '2022-09-01', next_service_date: '2026-07-30' },
        { name: 'Infusion Pump Alaris', serial_number: 'IP-AL-551', department: 'Pediatrics', status: 'Retired', purchase_date: '2019-03-20', next_service_date: '2025-03-20' }
      ]);

      // 5. Seed Maintenance Logs
      await MaintenanceLog.bulkCreate([
        { equipment_id: equipment[0].id, service_date: '2025-12-25', technician_notes: 'Biomedical inspection: sensor calibration and software patch. Operational.', cost: 350.00, performed_by: 'Alex Mercer (Biomed Tech)' },
        { equipment_id: equipment[2].id, service_date: '2026-01-10', technician_notes: 'Helium compressor check and coil adjustment. Scheduled next routine tune-up.', cost: 1200.00, performed_by: 'Sarah Connor (Admin)' }
      ]);

      console.log('Database seeded successfully.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

// Initialize server, database connection and start listening
const PORT = config.PORT;

const startServer = async () => {
  try {
    // 1. Authenticate & Synchronize Database
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    // sync({ force: false }) creates tables if they don't exist
    await sequelize.sync({ force: false });
    
    // Seed database if empty
    await seedDatabase();

    // 2. Initialize Socket.io
    socketService.init(server);

    // 3. Start scheduled background jobs
    cronService.startCronJobs();

    // 4. Run an initial alert sweep immediately to populate initial Alerts on launch
    await cronService.runAlertChecks();

    // 5. Start listening
    server.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(` MediStock Backend Server running on Port ${PORT}`);
      console.log(` Environment: ${config.NODE_ENV}`);
      console.log(` API Endpoint: http://localhost:${PORT}`);
      console.log(`====================================================`);
    });
  } catch (error) {
    console.error('Unable to start MediStock Server:', error);
    process.exit(1);
  }
};

startServer();
