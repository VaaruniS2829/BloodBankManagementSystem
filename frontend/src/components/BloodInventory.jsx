import React, { useState } from 'react';
import { formatDate } from '../utils/api.js';

export default function BloodInventory({ inventory, apiFetch, showAlert, refreshData }) {
  const [editingInventoryId, setEditingInventoryId] = useState(null);
  const [inventoryEditForm, setInventoryEditForm] = useState({ units: 0, minRequiredUnits: 5 });

  function startEditInventory(item) {
    setEditingInventoryId(item._id);
    setInventoryEditForm({
      units: item.units,
      minRequiredUnits: item.minRequiredUnits
    });
  }

  async function handleUpdateInventory(id, units, minRequiredUnits) {
    if (Number(units) < 0 || Number(minRequiredUnits) < 0) {
      showAlert('error', 'Units cannot be negative.');
      return;
    }
    try {
      const res = await apiFetch(`/inventory/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          units: Number(units),
          minRequiredUnits: Number(minRequiredUnits)
        })
      });
      showAlert('success', res.message);
      setEditingInventoryId(null);
      refreshData();
    } catch (error) {
      showAlert('error', error.message);
    }
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Manage Blood Stock Units</h2>
      </div>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Blood Group</th>
              <th>Available Units</th>
              <th>Min Required</th>
              <th>Last Updated</th>
              <th>Quick Adjust / Edit</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item._id}>
                <td>
                  <span className="badge badge-blood">{item.bloodGroup}</span>
                </td>
                <td>
                  {editingInventoryId === item._id ? (
                    <input
                      type="number"
                      min="0"
                      style={{ width: '80px', padding: '5px' }}
                      value={inventoryEditForm.units}
                      onChange={(e) =>
                        setInventoryEditForm({ ...inventoryEditForm, units: e.target.value })
                      }
                    />
                  ) : (
                    <strong>{item.units}</strong>
                  )}
                </td>
                <td>
                  {editingInventoryId === item._id ? (
                    <input
                      type="number"
                      min="0"
                      style={{ width: '80px', padding: '5px' }}
                      value={inventoryEditForm.minRequiredUnits}
                      onChange={(e) =>
                        setInventoryEditForm({
                          ...inventoryEditForm,
                          minRequiredUnits: e.target.value
                        })
                      }
                    />
                  ) : (
                    item.minRequiredUnits
                  )}
                </td>
                <td>{formatDate(item.updatedAt)}</td>
                <td>
                  {editingInventoryId === item._id ? (
                    <div className="action-buttons">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() =>
                          handleUpdateInventory(
                            item._id,
                            inventoryEditForm.units,
                            inventoryEditForm.minRequiredUnits
                          )
                        }
                      >
                        Save
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingInventoryId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="action-buttons">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() =>
                          handleUpdateInventory(item._id, item.units + 1, item.minRequiredUnits)
                        }
                      >
                        +1 Unit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() =>
                          handleUpdateInventory(
                            item._id,
                            Math.max(0, item.units - 1),
                            item.minRequiredUnits
                          )
                        }
                      >
                        -1 Unit
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEditInventory(item)}
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
