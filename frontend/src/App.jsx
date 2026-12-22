import React, { useState, useEffect } from 'react';
import { MENU_ITEMS, apiRequest } from './utils/api.js';
import { AlertBanner } from './components/Common.jsx';
import Login from './components/Login.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './components/Dashboard.jsx';
import DonorManagement from './components/DonorManagement.jsx';
import BloodGroupManagement from './components/BloodGroupManagement.jsx';
import BloodInventory from './components/BloodInventory.jsx';
import DonationRecords from './components/DonationRecords.jsx';
import DonationHistory from './components/DonationHistory.jsx';
import BloodRequestForm from './components/BloodRequestForm.jsx';
import RequestApproval from './components/RequestApproval.jsx';
import DonorSearch from './components/DonorSearch.jsx';
import BloodAvailability from './components/BloodAvailability.jsx';
import ReportsStats from './components/ReportsStats.jsx';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('bb_token') || '');
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('bb_admin');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const [dashboardData, setDashboardData] = useState(null);
  const [donors, setDonors] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);

  function showAlert(type, text) {
    setAlert({ type, text });
  }

  function handleLogout() {
    localStorage.removeItem('bb_token');
    localStorage.removeItem('bb_admin');
    setToken('');
    setAdmin(null);
    setDashboardData(null);
  }

  function apiFetch(endpoint, options = {}) {
    return apiRequest(endpoint, token, options, handleLogout);
  }

  async function loadAllData() {
    if (!token) return;
    setLoading(true);
    try {
      const [dash, donorList, invList, donationList, requestList] = await Promise.all([
        apiFetch('/dashboard'),
        apiFetch('/donors'),
        apiFetch('/inventory'),
        apiFetch('/donations'),
        apiFetch('/requests')
      ]);
      setDashboardData(dash);
      setDonors(donorList);
      setInventory(invList);
      setDonations(donationList);
      setRequests(requestList);
    } catch (error) {
      showAlert('error', error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadAllData();
    }
  }, [token]);

  function handleLoginSuccess(data) {
    localStorage.setItem('bb_token', data.token);
    localStorage.setItem('bb_admin', JSON.stringify(data.admin));
    setToken(data.token);
    setAdmin(data.admin);
    showAlert('success', `Welcome back, ${data.admin.name}!`);
  }

  if (!token) {
    return (
      <Login
        apiFetch={apiFetch}
        alert={alert}
        setAlert={setAlert}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const currentMenu = MENU_ITEMS.find((m) => m.id === activeTab);

  return (
    <div className="app-layout">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        admin={admin}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <header className="topbar">
          <h1>{currentMenu ? currentMenu.label : 'Dashboard'}</h1>
          <div className="topbar-right">
            <button className="btn btn-secondary btn-sm" onClick={loadAllData}>
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </header>

        <div className="page-body">
          <AlertBanner alert={alert} onClose={() => setAlert(null)} />

          {activeTab === 'dashboard' && (
            <Dashboard dashboardData={dashboardData} inventory={inventory} />
          )}

          {activeTab === 'donors' && (
            <DonorManagement
              donors={donors}
              apiFetch={apiFetch}
              showAlert={showAlert}
              refreshData={loadAllData}
            />
          )}

          {activeTab === 'bloodGroups' && (
            <BloodGroupManagement
              inventory={inventory}
              apiFetch={apiFetch}
              showAlert={showAlert}
              refreshData={loadAllData}
            />
          )}

          {activeTab === 'inventory' && (
            <BloodInventory
              inventory={inventory}
              apiFetch={apiFetch}
              showAlert={showAlert}
              refreshData={loadAllData}
            />
          )}

          {activeTab === 'recordDonation' && (
            <DonationRecords
              donors={donors}
              apiFetch={apiFetch}
              showAlert={showAlert}
              refreshData={loadAllData}
            />
          )}

          {activeTab === 'donationHistory' && (
            <DonationHistory
              donations={donations}
              apiFetch={apiFetch}
              showAlert={showAlert}
              refreshData={loadAllData}
            />
          )}

          {activeTab === 'newRequest' && (
            <BloodRequestForm
              apiFetch={apiFetch}
              showAlert={showAlert}
              refreshData={loadAllData}
            />
          )}

          {activeTab === 'requests' && (
            <RequestApproval
              requests={requests}
              apiFetch={apiFetch}
              showAlert={showAlert}
              refreshData={loadAllData}
            />
          )}

          {activeTab === 'donorSearch' && <DonorSearch donors={donors} />}

          {activeTab === 'availability' && <BloodAvailability inventory={inventory} />}

          {activeTab === 'reports' && (
            <ReportsStats
              dashboardData={dashboardData}
              inventory={inventory}
              donors={donors}
              donations={donations}
              requests={requests}
            />
          )}
        </div>
      </main>
    </div>
  );
}
