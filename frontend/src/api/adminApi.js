import axiosClient from './axiosClient';

function cleanParams(params = {}) {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export async function fetchAdminDashboard() {
  const response = await axiosClient.get('/admin/dashboard');
  return response.data;
}

export async function fetchAdminUsers(params) {
  const response = await axiosClient.get('/admin/users', {
    params: cleanParams(params),
  });
  return response.data;
}

export async function fetchAdminUserById(userId) {
  const response = await axiosClient.get(`/admin/users/${userId}`);
  return response.data;
}

export async function createAdminUser(payload) {
  const response = await axiosClient.post('/admin/users', payload);
  return response.data;
}

export async function fetchAdminStores(params) {
  const response = await axiosClient.get('/admin/stores', {
    params: cleanParams(params),
  });
  return response.data;
}

export async function createAdminStore(payload) {
  const response = await axiosClient.post('/admin/stores', payload);
  return response.data;
}
