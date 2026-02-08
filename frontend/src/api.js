const API_BASE = '/api';

export async function fetchDashboardStats() {
  const res = await fetch(`${API_BASE}/dashboard/stats`);
  return res.json();
}

export async function fetchRiders() {
  const res = await fetch(`${API_BASE}/riders`);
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
