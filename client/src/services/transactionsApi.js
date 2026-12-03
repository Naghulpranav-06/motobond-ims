import { apiRequest } from './apiClient.js';

export function fetchTransactions(params = {}) {
  const query = new URLSearchParams();
  if (params.type && params.type !== 'ALL') query.set('type', params.type);
  if (params.rollId) query.set('rollId', params.rollId);
  if (params.productId) query.set('productId', params.productId);
  if (params.vendorId) query.set('vendorId', params.vendorId);
  if (params.limit) query.set('limit', String(params.limit));

  const qs = query.toString();
  return apiRequest(`/transactions${qs ? `?${qs}` : ''}`);
}

export function fetchTransactionSparklines(range = '30D') {
  return apiRequest(
    `/transactions/sparklines?range=${encodeURIComponent(range)}`
  );
}
