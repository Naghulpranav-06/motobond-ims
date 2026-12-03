import { apiRequest } from './apiClient.js';

export function fetchRolls(params = {}) {
  const query = new URLSearchParams();
  if (params.availableOnly) query.set('availableOnly', 'true');
  if (params.status) query.set('status', params.status);
  if (params.productId) query.set('productId', params.productId);
  if (params.vendorId) query.set('vendorId', params.vendorId);
  if (params.search) query.set('search', params.search);
  if (params.limit) query.set('limit', String(params.limit));
  if (params.page) query.set('page', String(params.page));

  const qs = query.toString();
  return apiRequest(`/rolls${qs ? `?${qs}` : ''}`);
}

export function fetchRollById(rollId) {
  return apiRequest(`/rolls/${encodeURIComponent(rollId)}`, {
    bypassCache: true,
  });
}

export function createRoll(payload) {
  return apiRequest('/rolls', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function cutRoll(rollId, payload) {
  return apiRequest(`/rolls/${encodeURIComponent(rollId)}/cut`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateRollStatus(
  rollId,
  status,
  operatorNote = '',
  operatorName = ''
) {
  return apiRequest(`/rolls/${encodeURIComponent(rollId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, operatorNote, operatorName }),
  });
}
