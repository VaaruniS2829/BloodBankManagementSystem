import React, { useState } from 'react';
import { BLOOD_GROUPS } from '../utils/api.js';

export default function BloodRequestForm({ apiFetch, showAlert, refreshData }) {
  const [requestForm, setRequestForm] = useState({
    patientName: '',
    hospitalName: '',
    bloodGroup: 'A+',
    units: 1,
    contactPhone: '',
    reason: ''
  });

  async function handleRequestSubmit(e) {
    e.preventDefault();
    if (
      !requestForm.patientName.trim() ||
      !requestForm.hospitalName.trim() ||
      !requestForm.contactPhone.trim()
    ) {
      showAlert('error', 'Patient name, hospital name, and contact phone are required.');
      return;
    }
    if (Number(requestForm.units) < 1) {
      showAlert('error', 'Requested units must be at least 1.');
      return;
    }
    try {
      const res = await apiFetch('/requests', {
        method: 'POST',
        body: JSON.stringify(requestForm)
      });
      showAlert('success', res.message);
      setRequestForm({
        patientName: '',
        hospitalName: '',
        bloodGroup: 'A+',
        units: 1,
        contactPhone: '',
        reason: ''
      });
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Submit New Blood Request</h2>
      </div>
      <form onSubmit={handleRequestSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label>Patient Name *</label>
            <input
              type="text"
              value={requestForm.patientName}
              onChange={(e) => setRequestForm({ ...requestForm, patientName: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Hospital Name *</label>
            <input
              type="text"
              value={requestForm.hospitalName}
              onChange={(e) => setRequestForm({ ...requestForm, hospitalName: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Required Blood Group *</label>
            <select
              value={requestForm.bloodGroup}
              onChange={(e) => setRequestForm({ ...requestForm, bloodGroup: e.target.value })}
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Units Required *</label>
            <input
              type="number"
              min="1"
              max="20"
              value={requestForm.units}
              onChange={(e) => setRequestForm({ ...requestForm, units: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Contact Phone *</label>
            <input
              type="text"
              value={requestForm.contactPhone}
              onChange={(e) => setRequestForm({ ...requestForm, contactPhone: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label>Medical Reason / Notes</label>
          <input
            type="text"
            placeholder="e.g., Surgery requirement"
            value={requestForm.reason}
            onChange={(e) => setRequestForm({ ...requestForm, reason: e.target.value })}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Submit Blood Request
        </button>
      </form>
    </div>
  );
}
