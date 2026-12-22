import React, { useState } from 'react';

export default function DonationRecords({ donors, apiFetch, showAlert, refreshData }) {
  const [donationForm, setDonationForm] = useState({
    donorId: '',
    units: 1,
    donationDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  async function handleDonationSubmit(e) {
    e.preventDefault();
    if (!donationForm.donorId) {
      showAlert('error', 'Please select a donor.');
      return;
    }
    if (Number(donationForm.units) < 1) {
      showAlert('error', 'Donation units must be at least 1.');
      return;
    }
    try {
      const res = await apiFetch('/donations', {
        method: 'POST',
        body: JSON.stringify(donationForm)
      });
      showAlert('success', res.message);
      setDonationForm({
        donorId: '',
        units: 1,
        donationDate: new Date().toISOString().split('T')[0],
        notes: ''
      });
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Record New Blood Donation</h2>
      </div>
      {donors.length === 0 ? (
        <p className="empty-text">
          Please add at least one donor in Donor Management before recording a donation.
        </p>
      ) : (
        <form onSubmit={handleDonationSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Select Donor *</label>
              <select
                value={donationForm.donorId}
                onChange={(e) => setDonationForm({ ...donationForm, donorId: e.target.value })}
                required
              >
                <option value="">-- Choose Donor --</option>
                {donors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.bloodGroup}) - {d.city}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Units Donated *</label>
              <input
                type="number"
                min="1"
                max="10"
                value={donationForm.units}
                onChange={(e) => setDonationForm({ ...donationForm, units: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Donation Date *</label>
              <input
                type="date"
                value={donationForm.donationDate}
                onChange={(e) =>
                  setDonationForm({ ...donationForm, donationDate: e.target.value })
                }
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Notes (Optional)</label>
            <input
              type="text"
              placeholder="e.g., Voluntary camp donation"
              value={donationForm.notes}
              onChange={(e) => setDonationForm({ ...donationForm, notes: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Save Donation & Update Inventory
          </button>
        </form>
      )}
    </div>
  );
}
