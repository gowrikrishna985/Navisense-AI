const API_BASE = '/api';

export async function fetchDashboardStats() {
  const res = await fetch(`${API_BASE}/dashboard/stats`);
  return res.json();
}

export async function fetchRiders(city = null) {
  const url = city ? `${API_BASE}/riders?city=${city}` : `${API_BASE}/riders`;
  const res = await fetch(url);
  return res.json();
}

export async function fetchTrafficPrediction() {
  const res = await fetch(`${API_BASE}/traffic/predict`);
  return res.json();
}

export async function fetchWeatherRisk() {
  const res = await fetch(`${API_BASE}/weather/risk`);
  return res.json();
}

export async function optimizeRoute(payload = {}) {
  const res = await fetch(`${API_BASE}/routes/optimize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function fetchFatigueData() {
  const res = await fetch(`${API_BASE}/riders/fatigue`);
  return res.json();
}

export async function fetchCarbonMetrics() {
  const res = await fetch(`${API_BASE}/carbon/metrics`);
  return res.json();
}

export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE}/analytics/overview`);
  return res.json();
}

export async function dispatchDelivery(payload = {}) {
  const res = await fetch(`${API_BASE}/delivery/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function fetchNotifications(type = null) {
  const url = type ? `${API_BASE}/notifications?type=${type}` : `${API_BASE}/notifications`;
  const res = await fetch(url);
  return res.json();
}

export async function markNotificationsRead(id) {
  const res = await fetch(`${API_BASE}/notifications/read`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  });
  return res.json();
}

// ── City APIs ──

export async function fetchCities() {
  const res = await fetch(`${API_BASE}/cities`);
  return res.json();
}

export async function selectCity(city) {
  const res = await fetch(`${API_BASE}/cities/select`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ city }),
  });
  return res.json();
}

// ── Admin APIs ──

export async function fetchAdminOverview() {
  const res = await fetch(`${API_BASE}/admin/overview`);
  return res.json();
}

export async function fetchAdminDrivers() {
  const res = await fetch(`${API_BASE}/admin/drivers`);
  return res.json();
}

export async function addDriver(payload) {
  const res = await fetch(`${API_BASE}/admin/drivers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function updateDriver(id, payload) {
  const res = await fetch(`${API_BASE}/admin/drivers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function deleteDriver(id) {
  const res = await fetch(`${API_BASE}/admin/drivers/${id}`, { method: 'DELETE' });
  return res.json();
}

export async function fetchAdminCustomers() {
  const res = await fetch(`${API_BASE}/admin/customers`);
  return res.json();
}

export async function addCustomer(payload) {
  const res = await fetch(`${API_BASE}/admin/customers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function updateCustomer(id, payload) {
  const res = await fetch(`${API_BASE}/admin/customers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function deleteCustomer(id) {
  const res = await fetch(`${API_BASE}/admin/customers/${id}`, { method: 'DELETE' });
  return res.json();
}

export async function fetchAdminDeliveries() {
  const res = await fetch(`${API_BASE}/admin/deliveries`);
  return res.json();
}
