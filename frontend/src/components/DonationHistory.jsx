import React, { useState } from 'react';
import { BLOOD_GROUPS, formatDate } from '../utils/api.js';

export default function DonationHistory({ donations, apiFetch, showAlert, refreshData }) {
  const [historyFilter, setHistoryFilter] = useState({ search: '', bloodGroup: 'All' });

  const filteredDonations = donations.filter((item) => {
    const query = historyFilter.search.toLowerCase().trim();
    const matchesSearch =
      !query ||
      item.donorName.toLowerCase().includes(query) ||
      (item.notes && item.notes.toLowerCase().includes(query));
    const matchesGroup =
      historyFilter.bloodGroup === 'All' || item.bloodGroup === historyFilter.bloodGroup;
    return matchesSearch && matchesGroup;
  });

  async function handleDeleteDonation(id) {
    if (!window.confirm('Delete this donation record? Inventory units will be adjusted.')) return;
    try {
      const res = await apiFetch(`/donations/${id}`, { method: 'DELETE' });
      showAlert('success', res.message);
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Donation History ({filteredDonations.length})</h2>
      </div>
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search donor name or notes..."
          value={historyFilter.search}
          onChange={(e) => setHistoryFilter({ ...historyFilter, search: e.target.value })}
        />
        <select
          value={historyFilter.bloodGroup}
          onChange={(e) => setHistoryFilter({ ...historyFilter, bloodGroup: e.target.value })}
        >
          <option value="All">All Blood Groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
      </div>
      {filteredDonations.length === 0 ? (
        <p className="empty-text">No matching donation records found.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Donor Name</th>
                <th>Blood Group</th>
                <th>Units</th>
                <th>Date</th>
                <th>Notes</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonations.map((item) => (
                <tr key={item._id}>
                  <td>{item.donorName}</td>
                  <td>
                    <span className="badge badge-blood">{item.bloodGroup}</span>
                  </td>
                  <td>{item.units}</td>
                  <td>{formatDate(item.donationDate)}</td>
                  <td>{item.notes || '-'}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteDonation(item._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
