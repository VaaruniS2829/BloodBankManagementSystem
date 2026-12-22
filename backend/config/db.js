const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const BloodInventory = require('../models/BloodInventory');
const { BLOOD_GROUPS } = Admin;

async function seedInitialData() {
  try {
    const existingAdmin = await Admin.findOne({ email: 'admin@bloodbank.com' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await Admin.create({
        name: 'System Admin',
        email: 'admin@bloodbank.com',
        password: hashedPassword
      });
      console.log('Default admin created: admin@bloodbank.com / admin123');
    }

    for (let i = 0; i < BLOOD_GROUPS.length; i++) {
      const group = BLOOD_GROUPS[i];
      const exists = await BloodInventory.findOne({ bloodGroup: group });
      if (!exists) {
        await BloodInventory.create({
          bloodGroup: group,
          units: 0,
          minRequiredUnits: 5
        });
      }
    }
  } catch (error) {
    console.error('Error seeding initial data:', error.message);
  }
}

async function connectDB(mongoUri) {
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB successfully');
  await seedInitialData();
}

module.exports = connectDB;
