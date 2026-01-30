import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not a retry, attempt token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL.replace('/api', '')}/api/token/refresh/`, {
            refresh: refreshToken,
          });

          const { access } = response.data;
          localStorage.setItem('access_token', access);

          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, clear tokens and redirect to login
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }

    // Normalize error message
    const errorMessage =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Erro de conexao com o servidor';

    return Promise.reject({
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

// Auth services
export const authApi = {
  login: async (username, password) => {
    const response = await axios.post(`${API_URL.replace('/api', '')}/api/token/`, {
      username,
      password,
    });
    const { access, refresh } = response.data;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    return response;
  },
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
  isAuthenticated: () => !!localStorage.getItem('access_token'),
};

/**
 * Creates a standard CRUD API object for an entity.
 * Reduces boilerplate for entity-specific APIs.
 *
 * @param {string} endpoint - The API endpoint path (e.g., '/barbeiros/')
 * @param {Object} extraMethods - Additional methods to add to the API object
 */
function createCrudApi(endpoint, extraMethods = {}) {
  return {
    getAll: (params) => api.get(endpoint, { params }),
    getById: (id) => api.get(`${endpoint}${id}/`),
    create: (data) => api.post(endpoint, data),
    update: (id, data) => api.put(`${endpoint}${id}/`, data),
    delete: (id) => api.delete(`${endpoint}${id}/`),
    ...extraMethods,
  };
}

// Entity APIs using the factory pattern
export const barbeirosApi = createCrudApi('/barbeiros/');

export const servicosApi = createCrudApi('/servicos/');

export const clientesApi = createCrudApi('/clientes/', {
  historico: (id) => api.get(`/clientes/${id}/historico/`),
});

export const agendamentosApi = createCrudApi('/agendamentos/', {
  dashboard: () => api.get('/agendamentos/dashboard/'),
  agenda: (data) => api.get('/agendamentos/agenda/', { params: { data } }),
});

export default api;
