const express = require('express');
const BloodInventory = require('../models/BloodInventory');
const { BLOOD_GROUPS } = require('../models/Admin');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

// Get Blood Inventory / Availability
router.get('/', verifyToken, async (req, res) => {
  try {
    const { bloodGroup } = req.query;
    const filter = bloodGroup && bloodGroup !== 'All' ? { bloodGroup } : {};
    const inventory = await BloodInventory.find(filter).sort({ bloodGroup: 1 });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blood inventory.', error: error.message });
  }
});

// Add Blood Group Entry
router.post('/', verifyToken, async (req, res) => {
  try {
    const { bloodGroup, units, minRequiredUnits } = req.body;
    if (!bloodGroup || !BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({ message: 'Valid blood group is required.' });
    }

    const parsedUnits = Number(units || 0);
    const parsedMin = Number(minRequiredUnits !== undefined ? minRequiredUnits : 5);
    if (parsedUnits < 0 || parsedMin < 0) {
      return res.status(400).json({ message: 'Units cannot be negative.' });
    }

    const existing = await BloodInventory.findOne({ bloodGroup });
    if (existing) {
      return res.status(400).json({ message: `Blood group ${bloodGroup} already exists in inventory.` });
    }

    const item = await BloodInventory.create({
      bloodGroup,
      units: parsedUnits,
      minRequiredUnits: parsedMin,
      updatedAt: new Date()
    });
    res.status(201).json({ message: 'Blood group added to inventory.', item });
  } catch (error) {
    res.status(500).json({ message: 'Error adding blood group.', error: error.message });
  }
});

// Update Blood Inventory Stock
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { units, minRequiredUnits } = req.body;
    const updateFields = { updatedAt: new Date() };

    if (units !== undefined) {
      const parsedUnits = Number(units);
      if (isNaN(parsedUnits) || parsedUnits < 0) {
        return res.status(400).json({ message: 'Units must be 0 or greater.' });
      }
      updateFields.units = parsedUnits;
    }

    if (minRequiredUnits !== undefined) {
      const parsedMin = Number(minRequiredUnits);
      if (isNaN(parsedMin) || parsedMin < 0) {
        return res.status(400).json({ message: 'Minimum required units must be 0 or greater.' });
      }
      updateFields.minRequiredUnits = parsedMin;
    }

    const updated = await BloodInventory.findByIdAndUpdate(req.params.id, updateFields, { new: true });
    if (!updated) {
      return res.status(404).json({ message: 'Inventory record not found.' });
    }
    res.json({ message: 'Inventory updated successfully.', item: updated });
  } catch (error) {
    res.status(500).json({ message: 'Error updating inventory.', error: error.message });
  }
});

// Delete Blood Group Entry
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const deleted = await BloodInventory.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Inventory record not found.' });
    }
    res.json({ message: 'Blood group removed from inventory.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting blood group.', error: error.message });
  }
});

module.exports = router;
