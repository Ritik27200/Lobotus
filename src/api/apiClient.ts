import axios from 'axios';

export const apiClient = axios.create({
  baseURL: 'https://apex.metricinfo.com/ords/accounts',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle global errors here
    console.error('API Error:', error?.response?.data || error.message);
    return Promise.reject(error);
  }
);
