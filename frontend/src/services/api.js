import axios from 'axios';

// In development, Vite proxies /api/* to the backend on port 5000.
// In production, set VITE_API_URL to the deployed backend URL.
const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '').replace(/\/$/, ''),
  timeout: 70000, // free hosting can take ~1 minute to wake up after being idle
});

// One request returns everything the dashboard needs: { user, repos, followers, following, events, meta }.
export const getProfile = (username) => api.get(`/api/users/${encodeURIComponent(username)}/profile`);
export const getRateLimit = () => api.get('/api/rate-limit');

// Autocomplete suggestions: { items: [{ login, avatar_url, type }] }
export const searchUsers = (q) => api.get('/api/search/users', { params: { q } });
// Newest repositories ranked by stars: { period, language, items: [...] }
export const getTrending = ({ language = '', period = 'week' } = {}) =>
  api.get('/api/trending', { params: { period, ...(language ? { language } : {}) } });
