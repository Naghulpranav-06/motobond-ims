import { apiRequest } from './apiClient.js';

export function submitEnquiry(payload) {
  return apiRequest('/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
