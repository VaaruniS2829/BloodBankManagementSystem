const express = require('express');
const Donor = require('../models/Donor');
const BloodInventory = require('../models/BloodInventory');
const Donation = require('../models/Donation');
const BloodRequest = require('../models/BloodRequest');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();

// Dashboard & Reports Statistics
router.get('/', verifyToken, async (req, res) => {
  try {
    const [totalDonors, availableDonors, inventory, donations, requests] = await Promise.all([
      Donor.countDocuments(),
      Donor.countDocuments({ isAvailable: true }),
      BloodInventory.find().sort({ bloodGroup: 1 }),
      Donation.find().sort({ donationDate: -1 }),
      BloodRequest.find().sort({ requestDate: -1 })
    ]);

    let totalUnits = 0;
    const lowStockGroups = [];
    for (let i = 0; i < inventory.length; i++) {
      totalUnits += inventory[i].units;
      if (inventory[i].units < inventory[i].minRequiredUnits) {
        lowStockGroups.push(inventory[i]);
      }
    }

    let totalDonatedUnits = 0;
    for (let i = 0; i < donations.length; i++) {
      totalDonatedUnits += donations[i].units;
    }

    let pendingRequests = 0;
    let approvedRequests = 0;
    let rejectedRequests = 0;
    let totalIssuedUnits = 0;

    for (let i = 0; i < requests.length; i++) {
      if (requests[i].status === 'Pending') pendingRequests++;
      else if (requests[i].status === 'Approved') {
        approvedRequests++;
        totalIssuedUnits += requests[i].units;
      } else if (requests[i].status === 'Rejected') rejectedRequests++;
    }

    res.json({
      stats: {
        totalDonors,
        availableDonors,
        totalUnits,
        totalDonations: donations.length,
        totalDonatedUnits,
        totalRequests: requests.length,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        totalIssuedUnits
      },
      inventory,
      lowStockGroups,
      recentDonations: donations.slice(0, 5),
      recentRequests: requests.slice(0, 5)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error loading dashboard stats.', error: error.message });
  }
});

module.exports = router;
