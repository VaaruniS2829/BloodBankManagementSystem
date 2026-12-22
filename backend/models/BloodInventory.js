const mongoose = require('mongoose');
const { BLOOD_GROUPS } = require('./Admin');

const bloodInventorySchema = new mongoose.Schema({
  bloodGroup: { type: String, required: true, unique: true, enum: BLOOD_GROUPS },
  units: { type: Number, required: true, default: 0, min: 0 },
  minRequiredUnits: { type: Number, default: 5, min: 0 },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BloodInventory', bloodInventorySchema);
