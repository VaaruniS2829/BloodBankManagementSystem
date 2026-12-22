import React, { useState } from 'react';
import { StatusBadge } from './Common.jsx';
import { BLOOD_GROUPS } from '../utils/api.js';

export default function BloodGroupManagement({ inventory, apiFetch, showAlert, refreshData }) {
  const [newGroupForm, setNewGroupForm] = useState({
    bloodGroup: 'A+',
    units: 0,
    minRequiredUnits: 5
  });

  async function handleAddBloodGroup(e) {
    e.preventDefault();
    try {
      const res = await apiFetch('/inventory', {
        method: 'POST',
        body: JSON.stringify(newGroupForm)
      });
      showAlert('success', res.message);
      setNewGroupForm({ bloodGroup: 'A+', units: 0, minRequiredUnits: 5 });
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  async function handleDeleteBloodGroup(id) {
    if (!window.confirm('Remove this blood group from inventory?')) return;
    try {
      const res = await apiFetch(`/inventory/${id}`, { method: 'DELETE' });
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
          <h2>Add Blood Group Entry</h2>
        </div>
        <form onSubmit={handleAddBloodGroup}>
          <div className="form-grid">
            <div className="form-group">
              <label>Blood Group</label>
              <select
                value={newGroupForm.bloodGroup}
                onChange={(e) => setNewGroupForm({ ...newGroupForm, bloodGroup: e.target.value })}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Initial Units</label>
              <input
                type="number"
                min="0"
                value={newGroupForm.units}
                onChange={(e) => setNewGroupForm({ ...newGroupForm, units: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Minimum Threshold Units</label>
              <input
                type="number"
                min="0"
                value={newGroupForm.minRequiredUnits}
                onChange={(e) =>
                  setNewGroupForm({ ...newGroupForm, minRequiredUnits: e.target.value })
                }
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            Add Blood Group
          </button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Configured Blood Groups</h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Blood Group</th>
                <th>Current Units</th>
                <th>Min Threshold</th>
                <th>Stock Health</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item._id}>
                  <td>
                    <span className="badge badge-blood">{item.bloodGroup}</span>
                  </td>
                  <td>{item.units}</td>
                  <td>{item.minRequiredUnits}</td>
                  <td>
                    <StatusBadge
                      status={
                        item.units === 0
                          ? 'Out of Stock'
                          : item.units < item.minRequiredUnits
                          ? 'Low Stock'
                          : 'Healthy'
                      }
                    />
                  </td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteBloodGroup(item._id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
