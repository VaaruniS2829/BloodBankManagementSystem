export const API_URL = 'http://localhost:5000/api';
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'donors', label: 'Donor Management' },
  { id: 'bloodGroups', label: 'Blood Group Management' },
  { id: 'inventory', label: 'Blood Inventory' },
  { id: 'recordDonation', label: 'Blood Donation Records' },
  { id: 'donationHistory', label: 'Donation History' },
  { id: 'newRequest', label: 'Blood Request' },
  { id: 'requests', label: 'Request Approval' },
  { id: 'donorSearch', label: 'Donor Search' },
  { id: 'availability', label: 'Blood Availability' },
  { id: 'reports', label: 'Reports & Statistics' }
];

export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString();
}

export async function apiRequest(endpoint, token, options = {}, onUnauthorized) {
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && onUnauthorized) {
    onUnauthorized();
    throw new Error(data.message || 'Session expired. Please log in again.');
  }
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}
