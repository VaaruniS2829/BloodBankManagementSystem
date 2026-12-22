const mongoose = require('mongoose');
const { BLOOD_GROUPS } = require('./Admin');

const donationSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
  donorName: { type: String, required: true },
  bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS },
  units: { type: Number, required: true, min: 1 },
  donationDate: { type: Date, default: Date.now },
  notes: { type: String, trim: true, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Donation', donationSchema);
