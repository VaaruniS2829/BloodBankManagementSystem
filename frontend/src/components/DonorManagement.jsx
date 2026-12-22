import React, { useState } from 'react';
import { StatusBadge } from './Common.jsx';
import { BLOOD_GROUPS, formatDate } from '../utils/api.js';

const EMPTY_DONOR = {
  name: '',
  age: '',
  gender: 'Male',
  bloodGroup: 'A+',
  phone: '',
  email: '',
  city: '',
  isAvailable: true
};

export default function DonorManagement({ donors, apiFetch, showAlert, refreshData }) {
  const [donorForm, setDonorForm] = useState(EMPTY_DONOR);
  const [editingDonorId, setEditingDonorId] = useState(null);

  async function handleDonorSubmit(e) {
    e.preventDefault();
    const ageNum = Number(donorForm.age);
    if (!donorForm.name.trim() || !donorForm.phone.trim() || !donorForm.city.trim()) {
      showAlert('error', 'Name, phone, and city are required.');
      return;
    }
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
      showAlert('error', 'Donor age must be between 18 and 65.');
      return;
    }

    try {
      if (editingDonorId) {
        const res = await apiFetch(`/donors/${editingDonorId}`, {
          method: 'PUT',
          body: JSON.stringify(donorForm)
        });
        showAlert('success', res.message);
        setEditingDonorId(null);
      } else {
        const res = await apiFetch('/donors', {
          method: 'POST',
          body: JSON.stringify(donorForm)
        });
        showAlert('success', res.message);
      }
      setDonorForm(EMPTY_DONOR);
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  function startEditDonor(donor) {
    setEditingDonorId(donor._id);
    setDonorForm({
      name: donor.name,
      age: donor.age,
      gender: donor.gender,
      bloodGroup: donor.bloodGroup,
      phone: donor.phone,
      email: donor.email || '',
      city: donor.city,
      isAvailable: donor.isAvailable
    });
  }

  async function handleDeleteDonor(id) {
    if (!window.confirm('Are you sure you want to delete this donor?')) return;
    try {
      const res = await apiFetch(`/donors/${id}`, { method: 'DELETE' });
      showAlert('success', res.message);
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  return (
    <div>
      <div className="panel">
        <div className="panel-header">
          <h2>{editingDonorId ? 'Update Donor' : 'Add New Donor'}</h2>
        </div>
        <form onSubmit={handleDonorSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={donorForm.name}
                onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Age (18-65) *</label>
              <input
                type="number"
                min="18"
                max="65"
                value={donorForm.age}
                onChange={(e) => setDonorForm({ ...donorForm, age: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Gender *</label>
              <select
                value={donorForm.gender}
                onChange={(e) => setDonorForm({ ...donorForm, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Blood Group *</label>
              <select
                value={donorForm.bloodGroup}
                onChange={(e) => setDonorForm({ ...donorForm, bloodGroup: e.target.value })}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Phone *</label>
              <input
                type="text"
                value={donorForm.phone}
                onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={donorForm.email}
                onChange={(e) => setDonorForm({ ...donorForm, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>City *</label>
              <input
                type="text"
                value={donorForm.city}
                onChange={(e) => setDonorForm({ ...donorForm, city: e.target.value })}
                required
              />
            </div>
            <div className="checkbox-row">
              <input
                type="checkbox"
                id="donorAvail"
                checked={donorForm.isAvailable}
                onChange={(e) => setDonorForm({ ...donorForm, isAvailable: e.target.checked })}
              />
              <label htmlFor="donorAvail">Available to Donate</label>
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingDonorId ? 'Update Donor' : 'Add Donor'}
            </button>
            {editingDonorId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingDonorId(null);
                  setDonorForm(EMPTY_DONOR);
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Registered Donors ({donors.length})</h2>
        </div>
        {donors.length === 0 ? (
          <p className="empty-text">No donors registered yet.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age / Gender</th>
                  <th>Blood Group</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Last Donation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {donors.map((d) => (
                  <tr key={d._id}>
                    <td>{d.name}</td>
                    <td>
                      {d.age} / {d.gender}
                    </td>
                    <td>
                      <span className="badge badge-blood">{d.bloodGroup}</span>
                    </td>
                    <td>{d.phone}</td>
                    <td>{d.city}</td>
                    <td>
                      <StatusBadge status={d.isAvailable ? 'Available' : 'Unavailable'} />
                    </td>
                    <td>{formatDate(d.lastDonationDate)}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEditDonor(d)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteDonor(d._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
