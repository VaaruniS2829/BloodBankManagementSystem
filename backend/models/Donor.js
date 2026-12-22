const mongoose = require('mongoose');
const { BLOOD_GROUPS } = require('./Admin');

const donorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 18, max: 65 },
  gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
  bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS },
  phone: { type: String, required: true, trim: true },
  email: { type: String, trim: true, default: '' },
  city: { type: String, required: true, trim: true },
  lastDonationDate: { type: Date, default: null },
  isAvailable: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Donor', donorSchema);
