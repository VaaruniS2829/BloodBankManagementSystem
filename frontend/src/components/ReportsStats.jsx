import React from 'react';
import { StatCard } from './Common.jsx';
import { BLOOD_GROUPS } from '../utils/api.js';

export default function ReportsStats({ dashboardData, inventory, donors, donations, requests }) {
  if (!dashboardData) return null;

  return (
    <div>
      <div className="panel">
        <div className="panel-header">
          <h2>Blood Bank Summary Report</h2>
          <button className="btn btn-primary btn-sm no-print" onClick={() => window.print()}>
            Print Report
          </button>
        </div>
        <div className="stats-grid">
          <StatCard title="Registered Donors" value={dashboardData.stats.totalDonors} />
          <StatCard
            title="Total Units Collected"
            value={dashboardData.stats.totalDonatedUnits}
          />
          <StatCard title="Total Units Issued" value={dashboardData.stats.totalIssuedUnits} />
          <StatCard title="Current Stock Units" value={dashboardData.stats.totalUnits} />
        </div>

        <h3 style={{ marginBottom: '12px', color: '#b71c1c' }}>Blood Group Wise Breakdown</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Blood Group</th>
                <th>Current Stock</th>
                <th>Registered Donors</th>
                <th>Total Donations</th>
                <th>Total Requests</th>
              </tr>
            </thead>
            <tbody>
              {BLOOD_GROUPS.map((bg) => {
                const stockItem = inventory.find((i) => i.bloodGroup === bg);
                const donorCount = donors.filter((d) => d.bloodGroup === bg).length;
                const donationCount = donations.filter((dn) => dn.bloodGroup === bg).length;
                const reqCount = requests.filter((r) => r.bloodGroup === bg).length;
                return (
                  <tr key={bg}>
                    <td>
                      <span className="badge badge-blood">{bg}</span>
                    </td>
                    <td>{stockItem ? stockItem.units : 0} units</td>
                    <td>{donorCount}</td>
                    <td>{donationCount}</td>
                    <td>{reqCount}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Request Processing Summary</h2>
        </div>
        <div className="stats-grid">
          <StatCard title="Total Requests" value={dashboardData.stats.totalRequests} />
          <StatCard title="Pending" value={dashboardData.stats.pendingRequests} />
          <StatCard title="Approved" value={dashboardData.stats.approvedRequests} />
          <StatCard title="Rejected" value={dashboardData.stats.rejectedRequests} />
        </div>
      </div>
    </div>
  );
}
