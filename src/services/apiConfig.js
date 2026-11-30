const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE_URL = (
  configuredApiBaseUrl
  || (import.meta.env.PROD ? 'https://alighttechnologies-backend.onrender.com' : '')
).replace(/\/+$/, '');

export const apiUrl = (path) => (
  `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
);
