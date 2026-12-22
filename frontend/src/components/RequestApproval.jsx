import React, { useState } from 'react';
import { StatusBadge } from './Common.jsx';
import { BLOOD_GROUPS, formatDate } from '../utils/api.js';

export default function RequestApproval({ requests, apiFetch, showAlert, refreshData }) {
  const [requestFilter, setRequestFilter] = useState({
    search: '',
    bloodGroup: 'All',
    status: 'All'
  });

  const filteredRequests = requests.filter((req) => {
    const query = requestFilter.search.toLowerCase().trim();
    const matchesSearch =
      !query ||
      req.patientName.toLowerCase().includes(query) ||
      req.hospitalName.toLowerCase().includes(query) ||
      req.contactPhone.toLowerCase().includes(query);
    const matchesGroup =
      requestFilter.bloodGroup === 'All' || req.bloodGroup === requestFilter.bloodGroup;
    const matchesStatus =
      requestFilter.status === 'All' || req.status === requestFilter.status;
    return matchesSearch && matchesGroup && matchesStatus;
  });

  async function handleRequestDecision(id, status) {
    try {
      const res = await apiFetch(`/requests/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      showAlert('success', res.message);
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  async function handleDeleteRequest(id) {
    if (!window.confirm('Delete this blood request?')) return;
    try {
      const res = await apiFetch(`/requests/${id}`, { method: 'DELETE' });
      showAlert('success', res.message);
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Manage Blood Requests ({filteredRequests.length})</h2>
      </div>
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search patient, hospital, phone..."
          value={requestFilter.search}
          onChange={(e) => setRequestFilter({ ...requestFilter, search: e.target.value })}
        />
        <select
          value={requestFilter.bloodGroup}
          onChange={(e) => setRequestFilter({ ...requestFilter, bloodGroup: e.target.value })}
        >
          <option value="All">All Blood Groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
        <select
          value={requestFilter.status}
          onChange={(e) => setRequestFilter({ ...requestFilter, status: e.target.value })}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {filteredRequests.length === 0 ? (
        <p className="empty-text">No matching blood requests found.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Hospital</th>
                <th>Group</th>
                <th>Units</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Requested On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req) => (
                <tr key={req._id}>
                  <td>{req.patientName}</td>
                  <td>{req.hospitalName}</td>
                  <td>
                    <span className="badge badge-blood">{req.bloodGroup}</span>
                  </td>
                  <td>{req.units}</td>
                  <td>{req.contactPhone}</td>
                  <td>
                    <StatusBadge status={req.status} />
                  </td>
                  <td>{formatDate(req.requestDate)}</td>
                  <td>
                    <div className="action-buttons">
                      {req.status === 'Pending' && (
                        <>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleRequestDecision(req._id, 'Approved')}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleRequestDecision(req._id, 'Rejected')}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDeleteRequest(req._id)}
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
  );
}
