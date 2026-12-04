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

export async function fetchUserStores(params) {
  const response = await axiosClient.get('/stores', {
    params: cleanParams(params),
  });
  return response.data;
}

export async function submitStoreRating(storeId, rating) {
  const response = await axiosClient.put(`/ratings/${storeId}`, { rating });
  return response.data;
}
