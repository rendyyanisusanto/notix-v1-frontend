import api from './api';

// Get all contacts
export const getContacts = async (params = {}) => {
  const response = await api.get('/contacts', { params });
  return response.data.data;
};

// Get single contact
export const getContact = async (id) => {
  const response = await api.get(`/contacts/${id}`);
  return response.data.data;
};

// Create contact
export const createContact = async (data) => {
  const response = await api.post('/contacts', data);
  return response.data.data;
};

// Update contact
export const updateContact = async (id, data) => {
  const response = await api.put(`/contacts/${id}`, data);
  return response.data.data;
};

// Delete contact
export const deleteContact = async (id) => {
  const response = await api.delete(`/contacts/${id}`);
  return response.data;
};

// Bulk delete contacts
export const bulkDeleteContacts = async (contactIds) => {
  const response = await api.post('/contacts/bulk/delete', { contactIds });
  return response.data;
};

// Import contacts from CSV
export const importContactsCSV = async (file, groupId = null) => {
  const formData = new FormData();
  formData.append('file', file);
  if (groupId) {
    formData.append('groupId', groupId);
  }
  
  const response = await api.post('/contacts/import/csv', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.data;
};

// Export contacts to CSV
export const exportContactsCSV = async (params = {}) => {
  const response = await api.get('/contacts/export/csv', {
    params,
    responseType: 'blob',
  });
  
  // Create download link
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'contacts.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
  
  return { success: true };
};

// Add contacts to group
export const addContactsToGroup = async (contactIds, groupId) => {
  const response = await api.post('/contacts/bulk/add-to-group', {
    contactIds,
    groupId,
  });
  return response.data.data;
};

// Remove contacts from group
export const removeContactsFromGroup = async (contactIds, groupId) => {
  const response = await api.post('/contacts/bulk/remove-from-group', {
    contactIds,
    groupId,
  });
  return response.data.data;
};
