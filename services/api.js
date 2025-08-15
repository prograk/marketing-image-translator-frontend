// src/services/api.js
import axios from 'axios';
import toast from 'react-hot-toast';

// Configure API base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.detail || 'An error occurred';
    toast.error(message);
    return Promise.reject(error);
  }
);

// API functions
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response;
};

export const getTextRegions = async (sessionId) => {
  return await api.get(`/get-regions/${sessionId}`);
};

export const updateSelections = async (sessionId, selections) => {
  const formData = new FormData();
  formData.append('session_id', sessionId);
  formData.append('selections', JSON.stringify(selections));

  return await api.post('/update-selections', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const getSessionSummary = async (sessionId) => {
  return await api.get(`/session-summary/${sessionId}`);
};

export const translateImage = async (sessionId, targetLanguage, selectedRegions, apiKey, model) => {
  return await api.post('/translate', {
    session_id: sessionId,
    target_language: targetLanguage,
    selected_regions: Array.from(selectedRegions),
    api_key: apiKey,
    model: model,
    preserve_styling: true
  });
};

export const downloadImage = async (sessionId, language) => {
  const response = await api.get(`/download/${sessionId}`, {
    params: { language },
    responseType: 'blob',
  });

  // Create download link
  const url = window.URL.createObjectURL(new Blob([response]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `translated_${language}_${sessionId}.png`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const clearSession = async (sessionId) => {
  return await api.post(`/clear-session/${sessionId}`);
};

export default api;