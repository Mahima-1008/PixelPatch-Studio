import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5050/api';

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Resolve a server-relative /uploads/... path into a full URL for <img> and canvas.
 */
export function resolveAssetUrl(assetPath) {
  if (!assetPath) return '';
  if (
    assetPath.startsWith('http://') ||
    assetPath.startsWith('https://') ||
    assetPath.startsWith('blob:')
  ) {
    return assetPath;
  }
  return `${API_ORIGIN}${assetPath.startsWith('/') ? '' : '/'}${assetPath}`;
}

export function extractApiError(error, fallback = 'Request failed.') {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

export async function checkApiHealth() {
  const response = await apiClient.get('/health');
  return response.data;
}

export const uploadApi = {
  async uploadOriginal(file) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await apiClient.post('/uploads/original', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  async uploadExport(blob, filename = 'exported.png') {
    const formData = new FormData();
    formData.append('image', blob, filename);
    const response = await apiClient.post('/uploads/export', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },
};

export const projectApi = {
  async list() {
    const response = await apiClient.get('/projects');
    return response.data.data;
  },

  async getById(id) {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data.data;
  },

  async create(payload) {
    const response = await apiClient.post('/projects', payload);
    return response.data.data;
  },

  async update(id, payload) {
    const response = await apiClient.put(`/projects/${id}`, payload);
    return response.data.data;
  },

  async remove(id) {
    const response = await apiClient.delete(`/projects/${id}`);
    return response.data.data;
  },

  async exportProject(id, blob, filename = 'exported.png') {
    const formData = new FormData();
    formData.append('image', blob, filename);
    const response = await apiClient.post(`/projects/${id}/export`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },
};
