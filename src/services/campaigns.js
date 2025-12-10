import api from './api';

// Get all campaigns
export const getCampaigns = async (params = {}) => {
  const response = await api.get('/campaigns', { params });
  return response.data;
};

// Get single campaign
export const getCampaign = async (id) => {
  const response = await api.get(`/campaigns/${id}`);
  return response.data;
};

// Get campaign logs
export const getCampaignLogs = async (id, params = {}) => {
  const response = await api.get(`/campaigns/${id}/logs`, { params });
  return response.data;
};

// Create campaign
export const createCampaign = async (data) => {
  const response = await api.post('/campaigns', data);
  return response.data;
};

// Update campaign
export const updateCampaign = async (id, data) => {
  const response = await api.put(`/campaigns/${id}`, data);
  return response.data;
};

// Delete campaign
export const deleteCampaign = async (id) => {
  const response = await api.delete(`/campaigns/${id}`);
  return response.data;
};

// Start campaign
export const startCampaign = async (id) => {
  const response = await api.post(`/campaigns/${id}/start`);
  return response.data;
};

// Pause campaign
export const pauseCampaign = async (id) => {
  const response = await api.post(`/campaigns/${id}/pause`);
  return response.data;
};

// Resume campaign
export const resumeCampaign = async (id) => {
  const response = await api.post(`/campaigns/${id}/resume`);
  return response.data;
};

// Cancel campaign
export const cancelCampaign = async (id) => {
  const response = await api.post(`/campaigns/${id}/cancel`);
  return response.data;
};
