import React from 'react';

export function StatCard({ title, value, subtitle }) {
  return (
    <div className="stat-card">
      <h3>{title}</h3>
      <div className="stat-value">{value}</div>
      {subtitle && <div className="stat-sub">{subtitle}</div>}
    </div>
  );
}

export function StatusBadge({ status }) {
  let badgeClass = 'badge-yellow';
  if (status === 'Approved' || status === 'Available' || status === 'Healthy') {
    badgeClass = 'badge-green';
  } else if (status === 'Rejected' || status === 'Out of Stock' || status === 'Unavailable') {
    badgeClass = 'badge-red';
  }
  return <span className={`badge ${badgeClass}`}>{status}</span>;
}

export function AlertBanner({ alert, onClose }) {
  if (!alert) return null;
  return (
    <div className={`alert ${alert.type === 'error' ? 'alert-error' : 'alert-success'}`}>
      <span>{alert.text}</span>
      <button className="alert-close" onClick={onClose}>
        &times;
      </button>
    </div>
  );
}
