const mongoose = require('mongoose');
const { BLOOD_GROUPS } = require('./Admin');

const bloodRequestSchema = new mongoose.Schema({
  patientName: { type: String, required: true, trim: true },
  hospitalName: { type: String, required: true, trim: true },
  bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS },
  units: { type: Number, required: true, min: 1 },
  contactPhone: { type: String, required: true, trim: true },
  reason: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  requestDate: { type: Date, default: Date.now },
  processedAt: { type: Date, default: null }
});

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
