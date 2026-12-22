const express = require('express');
const BloodRequest = require('../models/BloodRequest');
const BloodInventory = require('../models/BloodInventory');
const { BLOOD_GROUPS } = require('../models/Admin');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

// Get All Blood Requests
router.get('/', verifyToken, async (req, res) => {
  try {
    const { status, bloodGroup, search } = req.query;
    const filter = {};
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (bloodGroup && bloodGroup !== 'All') {
      filter.bloodGroup = bloodGroup;
    }
    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ patientName: regex }, { hospitalName: regex }, { contactPhone: regex }];
    }

    const requests = await BloodRequest.find(filter).sort({ requestDate: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blood requests.', error: error.message });
  }
});

// Create Blood Request
router.post('/', verifyToken, async (req, res) => {
  try {
    const { patientName, hospitalName, bloodGroup, units, contactPhone, reason } = req.body;
    if (!patientName || !hospitalName || !bloodGroup || !units || !contactPhone) {
      return res.status(400).json({ message: 'Please fill in all required request fields.' });
    }

    const parsedUnits = Number(units);
    if (isNaN(parsedUnits) || parsedUnits < 1) {
      return res.status(400).json({ message: 'Requested units must be at least 1.' });
    }
    if (!BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({ message: 'Invalid blood group.' });
    }

    const request = await BloodRequest.create({
      patientName,
      hospitalName,
      bloodGroup,
      units: parsedUnits,
      contactPhone,
      reason: reason || '',
      status: 'Pending'
    });

    res.status(201).json({ message: 'Blood request submitted successfully.', request });
  } catch (error) {
    res.status(500).json({ message: 'Error creating blood request.', error: error.message });
  }
});

// Approve or Reject Blood Request
router.put('/:id/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected.' });
    }

    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Blood request not found.' });
    }
    if (request.status !== 'Pending') {
      return res.status(400).json({ message: `Request is already ${request.status}.` });
    }

    if (status === 'Approved') {
      const inventory = await BloodInventory.findOne({ bloodGroup: request.bloodGroup });
      if (!inventory || inventory.units < request.units) {
        return res.status(400).json({
          message: `Insufficient ${request.bloodGroup} blood units. Available: ${
            inventory ? inventory.units : 0
          }, Required: ${request.units}.`
        });
      }
      inventory.units -= request.units;
      inventory.updatedAt = new Date();
      await inventory.save();
    }

    request.status = status;
    request.processedAt = new Date();
    await request.save();

    res.json({ message: `Blood request ${status.toLowerCase()} successfully.`, request });
  } catch (error) {
    res.status(500).json({ message: 'Error updating request status.', error: error.message });
  }
});

// Delete Blood Request
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const deleted = await BloodRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Blood request not found.' });
    }
    res.json({ message: 'Blood request deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting blood request.', error: error.message });
  }
});

module.exports = router;
