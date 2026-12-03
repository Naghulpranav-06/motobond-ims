const RAW_API_URL = import.meta.env.VITE_API_URL || '';

function resolveApiBase() {
  const root = RAW_API_URL.trim().replace(/\/+$/, '').replace(/\/api$/, '');
  return `${root}/api`;
}

export const API_BASE = resolveApiBase();

const CACHE_TTL_MS = 30_000;
const getCache = new Map();
const inFlightRequests = new Map();

function invalidateRelatedCache(normalizedPath) {
  const resourceRoot = `/${normalizedPath.split('/').filter(Boolean)[0] || ''}`;
  const keysToRefetch = [];
  for (const key of getCache.keys()) {
    if (key.includes(resourceRoot) || key.includes('/transactions')) {
      getCache.delete(key);
      keysToRefetch.push(key);
    }
  }
  for (const url of keysToRefetch) {
    fetchAndStore(url).catch(() => {});
  }
}

async function fetchAndStore(url, fetchOptions = {}) {
  if (inFlightRequests.has(url)) {
    return inFlightRequests.get(url);
  }
  const promise = (async () => {
    const response = await fetch(url, fetchOptions);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    getCache.set(url, { data, timestamp: Date.now() });
    return data;
  })().finally(() => {
    inFlightRequests.delete(url);
  });

  inFlightRequests.set(url, promise);
  return promise;
}

export function clearApiCache() {
  getCache.clear();
}

export async function apiRequest(path, options = {}) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE}${normalizedPath}`;
  const method = (options.method || 'GET').toUpperCase();
  const { bypassCache = false, ...fetchInit } = options;

  const requestOptions = {
    ...fetchInit,
    headers: {
      'Content-Type': 'application/json',
      ...(fetchInit.headers || {}),
    },
  };

  if (method === 'GET' && !bypassCache) {
    const cached = getCache.get(url);
    if (cached) {
      const isFresh = Date.now() - cached.timestamp < CACHE_TTL_MS;
      if (!isFresh) {
        fetchAndStore(url, requestOptions).catch(() => {});
      }
      return cached.data;
    }
    return fetchAndStore(url, requestOptions);
  }

  if (method === 'GET' && bypassCache) {
    const response = await fetch(url, requestOptions);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    getCache.set(url, { data, timestamp: Date.now() });
    return data;
  }

  const response = await fetch(url, requestOptions);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  invalidateRelatedCache(normalizedPath);
  return data;
}
