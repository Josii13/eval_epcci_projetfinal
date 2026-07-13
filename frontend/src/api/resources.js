import client from './client.js';

/**
 * Fabrique un ensemble de fonctions CRUD pour une ressource.
 */
const crud = (base) => ({
  list: (params) => client.get(base, { params }).then((r) => r.data),
  get: (id) => client.get(`${base}/${id}`).then((r) => r.data),
  create: (payload) => client.post(base, payload).then((r) => r.data),
  update: (id, payload) => client.put(`${base}/${id}`, payload).then((r) => r.data),
  remove: (id) => client.delete(`${base}/${id}`).then((r) => r.data),
});

export const usersApi = {
  ...crud('/users'),
  resetPassword: (id, payload) => client.patch(`/users/${id}/password`, payload).then((r) => r.data),
};

export const enseignantsApi = crud('/enseignants');
export const matieresApi = crud('/matieres');
export const classesApi = crud('/classes');
export const criteresApi = crud('/criteres');
export const anneesApi = crud('/annees');

export const campagnesApi = {
  ...crud('/campagnes'),
  activer: (id, payload) => client.patch(`/campagnes/${id}/activer`, payload).then((r) => r.data),
  cloturer: (id) => client.patch(`/campagnes/${id}/cloturer`).then((r) => r.data),
  codes: (id) => client.get(`/campagnes/${id}/codes`).then((r) => r.data),
};

export const statsApi = {
  dashboard: (annee) => client.get('/stats/dashboard', { params: { annee } }).then((r) => r.data),
  parEnseignant: (annee) => client.get('/stats/enseignants', { params: { annee } }).then((r) => r.data),
  enseignant: (id, annee) => client.get(`/stats/enseignants/${id}`, { params: { annee } }).then((r) => r.data),
  classement: (limit = 5, annee) => client.get('/stats/classement', { params: { limit, annee } }).then((r) => r.data),
  parMatiere: (annee) => client.get('/stats/par-matiere', { params: { annee } }).then((r) => r.data),
  parClasse: (annee) => client.get('/stats/par-classe', { params: { annee } }).then((r) => r.data),
  campagne: (id) => client.get(`/stats/campagne/${id}`).then((r) => r.data),
};

export const analyticsApi = {
  decision: () => client.get('/stats/decision').then((r) => r.data),
  enseignant: (id) => client.get(`/stats/analytics/enseignant/${id}`).then((r) => r.data),
};

export const publicApi = {
  getFormulaire: (token) => client.get(`/public/evaluation/${token}`).then((r) => r.data),
  soumettre: (token, payload) => client.post(`/public/evaluation/${token}`, payload).then((r) => r.data),
};

export const authApi = {
  login: (payload) => client.post('/auth/login', payload).then((r) => r.data),
  logout: () => client.post('/auth/logout').then((r) => r.data),
  me: () => client.get('/auth/me').then((r) => r.data),
  changePassword: (payload) => client.post('/auth/change-password', payload).then((r) => r.data),
};
