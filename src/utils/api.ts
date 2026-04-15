import AsyncStorage from '@react-native-async-storage/async-storage';
import qs from 'qs';

const BASE_URL = 'https://leadquest.corelto.co/api/';

interface GetOptions {
  params?: Record<string, any>;
  paramsSerializer?: (params: Record<string, any>) => string;
}

const getHeaders = async (endpoint: string): Promise<Record<string, string>> => {
  const token = await AsyncStorage.getItem('crm-token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (token && !endpoint.includes('login')) {
    headers['Authorization'] = `Token token=${token}`;
  }
  return headers;
};

const api = {
  // ── GET ──────────────────────────────────────────────────────────────────
  async get<T>(endpoint: string, options: GetOptions = {}): Promise<T> {
    const headers = await getHeaders(endpoint);

    let queryString = '';
    if (options.params && Object.keys(options.params).length) {
      // Use custom paramsSerializer if provided (e.g. qs for arrays)
      // otherwise fall back to standard URLSearchParams
      const serialized = options.paramsSerializer
        ? options.paramsSerializer(options.params)
        : qs.stringify(options.params, {arrayFormat: 'brackets', skipNulls: true});
      queryString = '?' + serialized;
    }

    const response = await fetch(`${BASE_URL}${endpoint}${queryString}`, {
      method: 'GET',
      headers,
    });

    const json = await response.json();
    if (!response.ok) {
      throw {status: response.status, message: json.message || 'Something went wrong'};
    }
    return json as T;
  },

  // ── POST ─────────────────────────────────────────────────────────────────
  async post<T>(endpoint: string, data: Record<string, unknown> = {}): Promise<T> {
    const headers = await getHeaders(endpoint);

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    const json = await response.json();
    if (!response.ok) {
      throw {status: response.status, message: json.message || 'Something went wrong'};
    }
    return json as T;
  },

  // ── PUT ──────────────────────────────────────────────────────────────────
  async put<T>(endpoint: string, data: Record<string, unknown> = {}): Promise<T> {
    const headers = await getHeaders(endpoint);
    // console.log('>>>>>>>>',data)
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });

    const json = await response.json();
    if (!response.ok) {
      throw {status: response.status, message: json.message || 'Something went wrong'};
    }
    return json as T;
  },

  // ── DELETE ───────────────────────────────────────────────────────────────
  async delete<T>(endpoint: string, data?: Record<string, unknown>): Promise<T> {
    const headers = await getHeaders(endpoint);

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    // Some DELETE endpoints return empty body (204)
    const text = await response.text();
    const json = text ? JSON.parse(text) : {};

    if (!response.ok) {
      throw {status: response.status, message: json.message || 'Something went wrong'};
    }
    return json as T;
  },
};

export default api;