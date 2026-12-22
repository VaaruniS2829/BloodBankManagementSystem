const express = require('express');
const Donation = require('../models/Donation');
const Donor = require('../models/Donor');
const BloodInventory = require('../models/BloodInventory');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

// Get Donation History
router.get('/', verifyToken, async (req, res) => {
  try {
    const { bloodGroup, search } = req.query;
    const filter = {};
    if (bloodGroup && bloodGroup !== 'All') {
      filter.bloodGroup = bloodGroup;
    }
    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ donorName: regex }, { notes: regex }];
    }

    const donations = await Donation.find(filter)
      .populate('donor', 'name phone city bloodGroup')
      .sort({ donationDate: -1 });
    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching donations.', error: error.message });
  }
});

// Record New Donation
router.post('/', verifyToken, async (req, res) => {
  try {
    const { donorId, units, donationDate, notes } = req.body;
    if (!donorId || !units) {
      return res.status(400).json({ message: 'Donor and units are required.' });
    }

    const parsedUnits = Number(units);
    if (isNaN(parsedUnits) || parsedUnits < 1) {
      return res.status(400).json({ message: 'Donation units must be at least 1.' });
    }

    const donor = await Donor.findById(donorId);
    if (!donor) {
      return res.status(404).json({ message: 'Selected donor not found.' });
    }

    const dateObj = donationDate ? new Date(donationDate) : new Date();
    const donation = await Donation.create({
      donor: donor._id,
      donorName: donor.name,
      bloodGroup: donor.bloodGroup,
      units: parsedUnits,
      donationDate: dateObj,
      notes: notes || ''
    });

    donor.lastDonationDate = dateObj;
    await donor.save();

    await BloodInventory.findOneAndUpdate(
      { bloodGroup: donor.bloodGroup },
      { $inc: { units: parsedUnits }, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    res.status(201).json({ message: 'Donation recorded and inventory updated.', donation });
  } catch (error) {
    res.status(500).json({ message: 'Error recording donation.', error: error.message });
  }
});

// Delete Donation Record
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation record not found.' });
    }

    const inv = await BloodInventory.findOne({ bloodGroup: donation.bloodGroup });
    if (inv) {
      inv.units = Math.max(0, inv.units - donation.units);
      inv.updatedAt = new Date();
      await inv.save();
    }

    await Donation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Donation record deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting donation.', error: error.message });
  }
});

module.exports = router;
