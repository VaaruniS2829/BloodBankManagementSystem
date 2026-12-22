import React from 'react';
import { StatCard, StatusBadge } from './Common.jsx';
import { formatDate } from '../utils/api.js';

export default function Dashboard({ dashboardData, inventory }) {
  if (!dashboardData) return null;

  return (
    <div>
      <div className="stats-grid">
        <StatCard
          title="Total Donors"
          value={dashboardData.stats.totalDonors}
          subtitle={`${dashboardData.stats.availableDonors} available`}
        />
        <StatCard
          title="Total Blood Units"
          value={dashboardData.stats.totalUnits}
          subtitle="Across all blood groups"
        />
        <StatCard
          title="Total Donations"
          value={dashboardData.stats.totalDonations}
          subtitle={`${dashboardData.stats.totalDonatedUnits} units collected`}
        />
        <StatCard
          title="Pending Requests"
          value={dashboardData.stats.pendingRequests}
          subtitle={`${dashboardData.stats.approvedRequests} approved`}
        />
      </div>

      {dashboardData.lowStockGroups.length > 0 && (
        <div className="alert alert-warning">
          <span>
            <strong>Low Stock Alert:</strong>{' '}
            {dashboardData.lowStockGroups.map((g) => `${g.bloodGroup} (${g.units}u)`).join(', ')}
          </span>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <h2>Live Blood Stock Overview</h2>
        </div>
        <div className="blood-grid">
          {inventory.map((item) => (
            <div
              key={item._id}
              className={`blood-card ${item.units < item.minRequiredUnits ? 'low-stock' : ''}`}
            >
              <div className="blood-type-tag">{item.bloodGroup}</div>
              <div className="blood-units">{item.units}</div>
              <div className="blood-label">Units Available</div>
            </div>
          ))}
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="panel-header">
            <h2>Recent Donations</h2>
          </div>
          {dashboardData.recentDonations.length === 0 ? (
            <p className="empty-text">No donations recorded yet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Group</th>
                    <th>Units</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentDonations.map((d) => (
                    <tr key={d._id}>
                      <td>{d.donorName}</td>
                      <td>
                        <span className="badge badge-blood">{d.bloodGroup}</span>
                      </td>
                      <td>{d.units}</td>
                      <td>{formatDate(d.donationDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>Recent Blood Requests</h2>
          </div>
          {dashboardData.recentRequests.length === 0 ? (
            <p className="empty-text">No blood requests yet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Group</th>
                    <th>Units</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentRequests.map((r) => (
                    <tr key={r._id}>
                      <td>{r.patientName}</td>
                      <td>
                        <span className="badge badge-blood">{r.bloodGroup}</span>
                      </td>
                      <td>{r.units}</td>
                      <td>
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
