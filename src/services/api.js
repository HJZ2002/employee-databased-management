import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const employeeAPI = {
  getAll: (search = '', departmentId = '', config = {}) => {
    let url = `${API_BASE_URL}/employees`;
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (departmentId) {
      params.append('department_id', departmentId);
      params.append('departmentId', departmentId);
    }
    if (params.toString()) url += `?${params.toString()}`;
    return axios.get(url, config);
  },

  getById: (id, config = {}) =>
    axios.get(`${API_BASE_URL}/employees/${id}`, config),


  getHiringTrend: () =>
    axios.get(`${API_BASE_URL}/employees/hiring-trend`),

  create: (data) => axios.post(`${API_BASE_URL}/employees`, data),

  update: (id, data) => axios.put(`${API_BASE_URL}/employees/${id}`, data),

  delete: (id) => axios.delete(`${API_BASE_URL}/employees/${id}`),
};

export const departmentAPI = {
  getAll: (config = {}) => axios.get(`${API_BASE_URL}/departments`, config),
  create: (data) => axios.post(`${API_BASE_URL}/departments`, data),
  update: (id, data) => axios.put(`${API_BASE_URL}/departments/${id}`, data),
  delete: (id) => axios.delete(`${API_BASE_URL}/departments/${id}`),
};
