import { apiRequest } from './apiClient.js';

export function fetchProducts({ category, search, isActive } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'All') {
    params.set('category', category);
  }
  if (search) {
    params.set('search', search);
  }
  if (isActive !== undefined) {
    params.set('isActive', String(isActive));
  }
  const qs = params.toString();
  return apiRequest(`/products${qs ? `?${qs}` : ''}`);
}

export function createProduct(payload) {
  return apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateProduct(id, payload) {
  return apiRequest(`/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
