import api from './api';

// Get all contact groups
export const getContactGroups = async () => {
  const response = await api.get('/contact-groups');
  return response.data.data;
};

// Get single contact group
export const getContactGroup = async (id) => {
  const response = await api.get(`/contact-groups/${id}`);
  return response.data;
};

// Get contacts in a group
export const getGroupContacts = async (id) => {
  const response = await api.get(`/contact-groups/${id}/contacts`);
  return response.data;
};

// Create contact group
export const createContactGroup = async (data) => {
  const response = await api.post('/contact-groups', data);
  return response.data;
};

// Update contact group
export const updateContactGroup = async (id, data) => {
  const response = await api.put(`/contact-groups/${id}`, data);
  return response.data;
};

// Delete contact group
export const deleteContactGroup = async (id) => {
  const response = await api.delete(`/contact-groups/${id}`);
  return response.data;
};
