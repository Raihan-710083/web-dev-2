import config from '../config.js';

let authToken = typeof window !== 'undefined' ? window.localStorage.getItem('restaurant-app-token') : null;

/**
 * API Utility Functions
 * 
 * Helper functions for making API requests using the app configuration
 */

/**
 * Build the full API URL for an endpoint
 * @param {string} endpoint - API endpoint (e.g., '/articles')
 * @returns {string} Full API URL
 */
function buildApiUrl(endpoint) {
  const baseUrl = config.apiDomain.replace(/\/$/, ''); // Remove trailing slash
  const path = endpoint.replace(/^\//, ''); // Remove leading slash from endpoint
  return `${baseUrl}/${path}`;
}

function buildHeaders(options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (authToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  return headers;
}

function buildRequestOptions(options = {}) {
  return {
    credentials: 'include',
    ...options,
  };
}

function getTimeoutMs(options = {}) {
  return typeof options.timeoutMs === 'number' ? options.timeoutMs : 5000;
}

async function fetchWithTimeout(url, requestOptions = {}, timeoutMs = 5000) {
  const controller = new AbortController();
  let timeoutId;

  try {
    return await Promise.race([
      fetch(url, {
        ...requestOptions,
        signal: controller.signal,
      }),
      new Promise((_, reject) => {
        timeoutId = globalThis.setTimeout(() => {
          controller.abort();
          const error = new Error(`Request timed out after ${timeoutMs}ms`);
          error.name = 'TimeoutError';
          reject(error);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      globalThis.clearTimeout(timeoutId);
    }
  }
}

export function setAuthToken(token) {
  authToken = token || null;

  if (typeof window !== 'undefined') {
    if (authToken) {
      window.localStorage.setItem('restaurant-app-token', authToken);
    } else {
      window.localStorage.removeItem('restaurant-app-token');
    }
  }
}

/**
 * Make a GET request to the API
 * @param {string} endpoint - API endpoint (e.g., '/articles')
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>}
 */
export async function get(endpoint, options = {}) {
  const url = buildApiUrl(endpoint);
  return fetchWithTimeout(url, {
    ...buildRequestOptions(options),
    method: 'GET',
    headers: buildHeaders(options),
  }, getTimeoutMs(options));
}

/**
 * Make a POST request to the API
 * @param {string} endpoint - API endpoint
 * @param {object} data - Request body data
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>}
 */
export async function post(endpoint, data, options = {}) {
  const url = buildApiUrl(endpoint);
  return fetchWithTimeout(url, {
    ...buildRequestOptions(options),
    method: 'POST',
    headers: buildHeaders(options),
    body: JSON.stringify(data),
  }, getTimeoutMs(options));
}

/**
 * Make a PUT request to the API
 * @param {string} endpoint - API endpoint
 * @param {object} data - Request body data
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>}
 */
export async function put(endpoint, data, options = {}) {
  const url = buildApiUrl(endpoint);
  return fetchWithTimeout(url, {
    ...buildRequestOptions(options),
    method: 'PUT',
    headers: buildHeaders(options),
    body: JSON.stringify(data),
  }, getTimeoutMs(options));
}

/**
 * Make a DELETE request to the API
 * @param {string} endpoint - API endpoint
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>}
 */
export async function del(endpoint, options = {}) {
  const url = buildApiUrl(endpoint);
  return fetchWithTimeout(url, {
    ...buildRequestOptions(options),
    method: 'DELETE',
    headers: buildHeaders(options),
  }, getTimeoutMs(options));
}

/**
 * Get the full API URL for an endpoint
 * @param {string} endpoint - API endpoint
 * @returns {string} Full API URL
 */
export function getApiUrl(endpoint) {
  return buildApiUrl(endpoint);
}
