import api from "./api";

export const masterSearchVoters = (params?: Record<string, any>) =>
  api.get("/Voters/master-search", { params });

export const getVoterById = (id: number | string) => api.get(`/Voters/${id}`);

export const createVoter = (data: Record<string, any>) =>
  api.post("/Voters", data);

export const updateVoter = (id: number | string, data: Record<string, any>) =>
  api.put(`/Voters/${id}`, data);

export const deleteVoter = (id: number | string) => api.delete(`/Voters/${id}`);

export const getVillages = () => api.get("/Villages");
export const getCastes = () => api.get("/Castes");
export const getBoothsByVillage = (villageId: number | string) =>
  api.get(`/Booths/by-village/${villageId}`);
