const express = require('express');
const Donor = require('../models/Donor');
const { BLOOD_GROUPS } = require('../models/Admin');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

// Get / Search Donors
router.get('/', verifyToken, async (req, res) => {
  try {
    const { search, bloodGroup, available } = req.query;
    const filter = {};

    if (bloodGroup && bloodGroup !== 'All') {
      filter.bloodGroup = bloodGroup;
    }
    if (available === 'true') {
      filter.isAvailable = true;
    } else if (available === 'false') {
      filter.isAvailable = false;
    }
    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { city: regex }, { phone: regex }, { email: regex }];
    }

    const donors = await Donor.find(filter).sort({ createdAt: -1 });
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching donors.', error: error.message });
  }
});

// Create Donor
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, age, gender, bloodGroup, phone, email, city, lastDonationDate, isAvailable } =
      req.body;

    if (!name || !age || !gender || !bloodGroup || !phone || !city) {
      return res.status(400).json({ message: 'Please fill in all required donor fields.' });
    }
    const parsedAge = Number(age);
    if (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 65) {
      return res.status(400).json({ message: 'Donor age must be between 18 and 65.' });
    }
    if (!BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({ message: 'Invalid blood group.' });
    }

    const donor = await Donor.create({
      name,
      age: parsedAge,
      gender,
      bloodGroup,
      phone,
      email: email || '',
      city,
      lastDonationDate: lastDonationDate || null,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true
    });

    res.status(201).json({ message: 'Donor added successfully.', donor });
  } catch (error) {
    res.status(500).json({ message: 'Error creating donor.', error: error.message });
  }
});

// Update Donor
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { name, age, gender, bloodGroup, phone, email, city, lastDonationDate, isAvailable } =
      req.body;
    const parsedAge = Number(age);
    if (age !== undefined && (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 65)) {
      return res.status(400).json({ message: 'Donor age must be between 18 and 65.' });
    }

    const updated = await Donor.findByIdAndUpdate(
      req.params.id,
      {
        name,
        age: parsedAge,
        gender,
        bloodGroup,
        phone,
        email,
        city,
        lastDonationDate: lastDonationDate || null,
        isAvailable
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Donor not found.' });
    }
    res.json({ message: 'Donor updated successfully.', donor: updated });
  } catch (error) {
    res.status(500).json({ message: 'Error updating donor.', error: error.message });
  }
});

// Delete Donor
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const deleted = await Donor.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Donor not found.' });
    }
    res.json({ message: 'Donor deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting donor.', error: error.message });
  }
});

module.exports = router;
