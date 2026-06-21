const API_URL = 'http://localhost:5000/api';

// Helper to make fetch requests with auth headers
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('medistock_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
};

export const api = {
  auth: {
    login: (email, password) => request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
    register: (name, email, password, role) => request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role })
    }),
    getProfile: () => request('/auth/profile')
  },
  inventory: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/inventory?${query}`);
    },
    getById: (id) => request(`/inventory/${id}`),
    create: (data) => request('/inventory', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    update: (id, data) => request(`/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    delete: (id) => request(`/inventory/${id}`, {
      method: 'DELETE'
    })
  },
  suppliers: {
    getAll: () => request('/suppliers'),
    getById: (id) => request(`/suppliers/${id}`),
    create: (data) => request('/suppliers', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    update: (id, data) => request(`/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    delete: (id) => request(`/suppliers/${id}`, {
      method: 'DELETE'
    })
  },
  equipment: {
    getAll: () => request('/equipment'),
    getById: (id) => request(`/equipment/${id}`),
    create: (data) => request('/equipment', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    update: (id, data) => request(`/equipment/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    delete: (id) => request(`/equipment/${id}`, {
      method: 'DELETE'
    }),
    getLogs: (id) => request(`/equipment/${id}/maintenance`),
    createLog: (id, data) => request(`/equipment/${id}/maintenance`, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },
  alerts: {
    getAll: () => request('/alerts'),
    read: (id) => request(`/alerts/${id}/read`, {
      method: 'PUT'
    }),
    readAll: () => request('/alerts/mark-all-read', {
      method: 'POST'
    }),
    triggerCheck: () => request('/alerts/trigger-check', {
      method: 'POST'
    })
  },
  analytics: {
    getSummary: () => request('/analytics/summary'),
    getMonthlyUsage: () => request('/analytics/monthly-usage'),
    getDepartmentConsumption: () => request('/analytics/department-consumption'),
    getSupplierCosts: () => request('/analytics/supplier-costs'),
    getInventoryTrends: () => request('/analytics/inventory-trends')
  }
};
