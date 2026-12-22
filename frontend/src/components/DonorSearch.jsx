import React, { useState } from 'react';
import { StatusBadge } from './Common.jsx';
import { BLOOD_GROUPS } from '../utils/api.js';

export default function DonorSearch({ donors }) {
  const [donorSearchFilter, setDonorSearchFilter] = useState({
    search: '',
    bloodGroup: 'All',
    available: 'All'
  });

  const filteredDonors = donors.filter((d) => {
    const query = donorSearchFilter.search.toLowerCase().trim();
    const matchesSearch =
      !query ||
      d.name.toLowerCase().includes(query) ||
      d.city.toLowerCase().includes(query) ||
      d.phone.toLowerCase().includes(query);
    const matchesGroup =
      donorSearchFilter.bloodGroup === 'All' || d.bloodGroup === donorSearchFilter.bloodGroup;
    const matchesAvail =
      donorSearchFilter.available === 'All' ||
      (donorSearchFilter.available === 'true' && d.isAvailable) ||
      (donorSearchFilter.available === 'false' && !d.isAvailable);
    return matchesSearch && matchesGroup && matchesAvail;
  });

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Search Donors ({filteredDonors.length} Found)</h2>
      </div>
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name, city, or phone..."
          value={donorSearchFilter.search}
          onChange={(e) => setDonorSearchFilter({ ...donorSearchFilter, search: e.target.value })}
        />
        <select
          value={donorSearchFilter.bloodGroup}
          onChange={(e) =>
            setDonorSearchFilter({ ...donorSearchFilter, bloodGroup: e.target.value })
          }
        >
          <option value="All">All Blood Groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
        <select
          value={donorSearchFilter.available}
          onChange={(e) =>
            setDonorSearchFilter({ ...donorSearchFilter, available: e.target.value })
          }
        >
          <option value="All">All Availability</option>
          <option value="true">Available Only</option>
          <option value="false">Unavailable Only</option>
        </select>
      </div>

      {filteredDonors.length === 0 ? (
        <p className="empty-text">No donors match your search criteria.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Blood Group</th>
                <th>Age / Gender</th>
                <th>Phone</th>
                <th>City</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonors.map((d) => (
                <tr key={d._id}>
                  <td>{d.name}</td>
                  <td>
                    <span className="badge badge-blood">{d.bloodGroup}</span>
                  </td>
                  <td>
                    {d.age} / {d.gender}
                  </td>
                  <td>{d.phone}</td>
                  <td>{d.city}</td>
                  <td>
                    <StatusBadge status={d.isAvailable ? 'Available' : 'Unavailable'} />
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
