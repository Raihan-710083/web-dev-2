import axios from 'axios'
import config from '../config.js'

let authToken = typeof window !== 'undefined' ? window.localStorage.getItem('restaurant-app-token') : null

const apiClient = axios.create({
  baseURL: config.apiDomain.replace(/\/$/, ''),
  timeout: 5000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((requestConfig) => {
  if (authToken) {
    requestConfig.headers.Authorization = `Bearer ${authToken}`
  }

  return requestConfig
})

function buildApiUrl(endpoint) {
  const baseUrl = config.apiDomain.replace(/\/$/, '')
  const path = endpoint.replace(/^\//, '')
  return `${baseUrl}/${path}`
}

function createResponseLike(status, data) {
  const serialized = typeof data === 'string' ? data : JSON.stringify(data ?? null)

  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return data
    },
    async text() {
      return serialized
    },
  }
}

function createTimeoutError(timeoutMs) {
  const timeoutError = new Error(`Request timed out after ${timeoutMs}ms`)
  timeoutError.name = 'TimeoutError'
  return timeoutError
}

function normalizeRequestError(error, timeoutMs) {
  if (error.code === 'ECONNABORTED') {
    throw createTimeoutError(timeoutMs)
  }

  if (error.response) {
    return createResponseLike(error.response.status, error.response.data)
  }

  throw new TypeError(error.message || 'Network request failed')
}

async function request(method, endpoint, data, options = {}) {
  const timeoutMs = typeof options.timeoutMs === 'number' ? options.timeoutMs : 5000

  try {
    const response = await apiClient.request({
      url: endpoint,
      method,
      data,
      headers: options.headers,
      timeout: timeoutMs,
    })

    return createResponseLike(response.status, response.data)
  } catch (error) {
    return normalizeRequestError(error, timeoutMs)
  }
}

async function requestForm(method, endpoint, formData, options = {}) {
  const timeoutMs = typeof options.timeoutMs === 'number' ? options.timeoutMs : 5000

  try {
    const response = await apiClient.request({
      url: endpoint,
      method,
      data: formData,
      headers: {
        ...options.headers,
        'Content-Type': undefined,
      },
      timeout: timeoutMs,
    })

    return createResponseLike(response.status, response.data)
  } catch (error) {
    return normalizeRequestError(error, timeoutMs)
  }
}

export function setAuthToken(token) {
  authToken = token || null

  if (typeof window !== 'undefined') {
    if (authToken) {
      window.localStorage.setItem('restaurant-app-token', authToken)
    } else {
      window.localStorage.removeItem('restaurant-app-token')
    }
  }
}

export async function get(endpoint, options = {}) {
  return request('GET', endpoint, undefined, options)
}

export async function post(endpoint, data, options = {}) {
  return request('POST', endpoint, data, options)
}

export async function postForm(endpoint, formData, options = {}) {
  return requestForm('POST', endpoint, formData, options)
}

export async function put(endpoint, data, options = {}) {
  return request('PUT', endpoint, data, options)
}

export async function del(endpoint, options = {}) {
  return request('DELETE', endpoint, undefined, options)
}

export function getApiUrl(endpoint) {
  return buildApiUrl(endpoint)
}
