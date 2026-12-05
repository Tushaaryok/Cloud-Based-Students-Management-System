// service/api.js
// shared axios instance. every service file imports this, so the base URL lives in one place.

import axios from 'axios';
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000', // backend runs on port 5000
    headers: {
        'Content-Type': 'application/json',
    }
});
// attach the login token to every request(will start working once the auth module is ready).
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
export default api;
