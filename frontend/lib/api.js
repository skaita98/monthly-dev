import { getToken, removeToken } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  if (res.status === 401) {
    removeToken();
    window.location.href = '/login';
    return;
  }

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

export const authApi = {
  register: (email, password, name) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    }),

  login: (email, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
};

export const logsApi = {
  getLog: (date) => request(`/api/logs/${date}`),

  updateLog: (date, updates) =>
    request(`/api/logs/${date}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  getMonthLogs: (year, month) =>
    request(`/api/logs/month/${year}/${month}`)
};

export const statsApi = {
  getStats: () => request('/api/stats')
};

export const intentionsApi = {
  getCurrent: () => request('/api/intentions/current'),
  setCurrent: (intention) =>
    request('/api/intentions/current', {
      method: 'PUT',
      body: JSON.stringify({ intention })
    })
};
