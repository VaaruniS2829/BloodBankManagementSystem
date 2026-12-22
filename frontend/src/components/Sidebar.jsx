import React from 'react';
import { MENU_ITEMS } from '../utils/api.js';

export default function Sidebar({ activeTab, setActiveTab, admin, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>Blood Bank</h2>
        <span>Management System</span>
      </div>

      <nav className="sidebar-nav">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="admin-info">
          <strong>{admin?.name || 'Admin'}</strong>
          <small>{admin?.email || ''}</small>
        </div>
        <button className="btn btn-danger btn-full btn-sm" onClick={onLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
}
