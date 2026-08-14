import api from '../api';

// Voter endpoints
export const masterSearchVoters = (params) => api.get('/Voters/master-search', { params });
export const getVoterById = (id) => api.get(`/Voters/${id}`);
export const createVoter = (data) => api.post('/Voters', data);
export const updateVoter = (id, data) => api.put(`/Voters/${id}`, data);
export const deleteVoter = (id) => api.delete(`/Voters/${id}`);

// Village endpoints
export const getVillages = () => api.get('/Villages');
export const createVillage = (data) => api.post('/Villages', data);
export const updateVillage = (id, data) => api.put(`/Villages/${id}`, data);
export const deleteVillage = (id) => api.delete(`/Villages/${id}`);

// Booth endpoints
export const getBoothsByVillage = (villageId) => api.get(`/Booths/by-village/${villageId}`);
export const createBooth = (data) => api.post('/Booths', data);
export const updateBooth = (id, data) => api.put(`/Booths/${id}`, data);
export const deleteBooth = (id) => api.delete(`/Booths/${id}`);

// Caste & SubCaste endpoints
export const getCastes = () => api.get('/Castes');
export const createCaste = (data) => api.post('/Castes', data);
export const updateCaste = (id, data) => api.put(`/Castes/${id}`, data);
export const deleteCaste = (id) => api.delete(`/Castes/${id}`);
export const getSubCastesByCaste = (casteId) => api.get(`/SubCastes/by-caste/${casteId}`);

// Excel & Analytics endpoints
export const uploadVoterExcel = (formData) =>
  api.post('/Import/upload-excel', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const exportSurveyExcel = () => api.get('/Survey/export-excel', { responseType: 'blob' });
export const resetVotedMarkings = () => api.post('/Survey/reset-voted');
export const getDashboardStats = () => api.get('/Analytics/dashboard-stats');


export const searchVoterByEpic = (epicNo) => 
  api.get(`/Voters/search-epic?epicNo=${encodeURIComponent(epicNo)}`);

export const markVoterAsVoted = (voterId) => 
  api.post(`/Voters/${voterId}/mark-voted`);

export const uploadVoterPdf = (formData) =>
  api.post('/Import/upload-pdf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });