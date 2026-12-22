import React, { useState } from 'react';
import { StatusBadge } from './Common.jsx';
import { BLOOD_GROUPS } from '../utils/api.js';

export default function BloodAvailability({ inventory }) {
  const [availabilityCheck, setAvailabilityCheck] = useState({
    bloodGroup: 'A+',
    requiredUnits: 1
  });

  const checkedStock = inventory.find((i) => i.bloodGroup === availabilityCheck.bloodGroup);
  const availableUnitsForCheck = checkedStock ? checkedStock.units : 0;
  const isEnoughStock = availableUnitsForCheck >= Number(availabilityCheck.requiredUnits || 1);

  return (
    <div>
      <div className="panel">
        <div className="panel-header">
          <h2>Quick Blood Availability Checker</h2>
        </div>
        <div className="form-grid">
          <div className="form-group">
            <label>Select Blood Group</label>
            <select
              value={availabilityCheck.bloodGroup}
              onChange={(e) =>
                setAvailabilityCheck({ ...availabilityCheck, bloodGroup: e.target.value })
              }
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Units Needed</label>
            <input
              type="number"
              min="1"
              value={availabilityCheck.requiredUnits}
              onChange={(e) =>
                setAvailabilityCheck({ ...availabilityCheck, requiredUnits: e.target.value })
              }
            />
          </div>
        </div>
        <div className={`alert ${isEnoughStock ? 'alert-success' : 'alert-error'}`}>
          <span>
            {isEnoughStock
              ? `Available! ${availableUnitsForCheck} units of ${availabilityCheck.bloodGroup} are in stock.`
              : `Insufficient stock! Only ${availableUnitsForCheck} units of ${availabilityCheck.bloodGroup} available.`}
          </span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>All Blood Groups Availability</h2>
        </div>
        <div className="blood-grid">
          {inventory.map((item) => (
            <div
              key={item._id}
              className={`blood-card ${item.units < item.minRequiredUnits ? 'low-stock' : ''}`}
            >
              <div className="blood-type-tag">{item.bloodGroup}</div>
              <div className="blood-units">{item.units}</div>
              <div className="blood-label">Units in Stock</div>
              <div style={{ marginTop: '8px' }}>
                <StatusBadge status={item.units > 0 ? 'Available' : 'Out of Stock'} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
