import { apiRequest } from './apiClient.js';

export function fetchVendors() {
  return apiRequest('/vendors');
}

export function createVendor(payload) {
  return apiRequest('/vendors', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateVendor(id, payload) {
  return apiRequest(`/vendors/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
