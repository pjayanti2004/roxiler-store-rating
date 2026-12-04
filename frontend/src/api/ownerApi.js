import axiosClient from './axiosClient';

export async function fetchOwnerDashboard() {
  const response = await axiosClient.get('/owner/dashboard');
  return response.data;
}

export async function fetchOwnerStoreRatings(storeId, { page = 1, limit = 10 } = {}) {
  const response = await axiosClient.get(`/owner/stores/${storeId}/ratings`, {
    params: { page, limit },
  });
  return response.data;
}
