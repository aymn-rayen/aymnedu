import apiClient from './client'
import type { AuthTokens, LoginRequest, LoginRoleRequest, RegisterRequest, User, DashboardStats, CentreSearchResult, CentreRoleUser, Utilisateur, CreateUtilisateurRequest } from '@/types'
import type { PaginatedResponse, Eleve, CreateEleveRequest, Groupe, Paiement, Presence, Seance } from '@/types'

// ── Auth ───────────────────────────────────────────────────────────────────
export const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<AuthTokens>('/auth/login', data).then(r => r.data),
  loginByRole: (data: LoginRoleRequest) =>
    apiClient.post<AuthTokens>('/auth/login-role', data).then(r => r.data),
  searchCentres: (q: string) =>
    apiClient.get<CentreSearchResult[]>('/auth/centres/search', { params: { q } }).then(r => r.data),
  getCentreRoles: (centreId: number) =>
    apiClient.get<CentreRoleUser[]>(`/auth/centres/${centreId}/roles`).then(r => r.data),
  register: (data: RegisterRequest) =>
    apiClient.post<AuthTokens>('/auth/register', data).then(r => r.data),
  me: () =>
    apiClient.get<User>('/auth/me').then(r => r.data),
  refresh: (refresh_token?: string) =>
    apiClient.post<AuthTokens>('/auth/refresh', { refresh_token }).then(r => r.data),
  logout: (refresh_token?: string) =>
    apiClient.post('/auth/logout', { refresh_token }).catch(() => {}),
  revokeAll: () =>
    apiClient.post<{ message: string }>('/auth/revoke-all').then(r => r.data),
}

// ── Utilisateurs (gestion des rôles par l'admin) ─────────────────────────
export const utilisateursApi = {
  list: () =>
    apiClient.get<Utilisateur[]>('/utilisateurs').then(r => r.data),
  create: (data: CreateUtilisateurRequest) =>
    apiClient.post<Utilisateur>('/utilisateurs', data).then(r => r.data),
  resetPassword: (id: number, password: string) =>
    apiClient.patch<Utilisateur>(`/utilisateurs/${id}/password`, { password }).then(r => r.data),
  delete: (id: number) =>
    apiClient.delete(`/utilisateurs/${id}`),
}

// ── Dashboard ──────────────────────────────────────────────────────────────
export const dashboardApi = {
  stats: () =>
    apiClient.get<DashboardStats>('/dashboard/stats').then(r => r.data),
}

// ── Élèves ─────────────────────────────────────────────────────────────────
export const elevesApi = {
  list: (params?: { page?: number; q?: string; statut?: string }) =>
    apiClient.get<PaginatedResponse<Eleve>>('/eleves', { params }).then(r => r.data),
  get: (id: number) =>
    apiClient.get<Eleve>(`/eleves/${id}`).then(r => r.data),
  create: (data: CreateEleveRequest) =>
    apiClient.post<Eleve>('/eleves', data).then(r => r.data),
  inscriptionComplete: (data: import('@/types').InscriptionCompleteRequest) =>
    apiClient.post<import('@/types').InscriptionCompleteResponse>('/eleves/inscription-complete', data).then(r => r.data),
  update: (id: number, data: Partial<CreateEleveRequest>) =>
    apiClient.put<Eleve>(`/eleves/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    apiClient.delete(`/eleves/${id}`),
  search: (q: string) =>
    apiClient.get<Eleve[]>('/eleves/search', { params: { q } }).then(r => r.data),
  quickSearch: (q: string) =>
    apiClient.get<import('@/types').EleveQuickSummary[]>('/eleves/quick-search', { params: { q } }).then(r => r.data),
}

// ── Groupes ────────────────────────────────────────────────────────────────
export const groupesApi = {
  list: () =>
    apiClient.get<Groupe[]>('/groupes').then(r => r.data),
  get: (id: number) =>
    apiClient.get<Groupe>(`/groupes/${id}`).then(r => r.data),
  create: (data: Partial<Groupe>) =>
    apiClient.post<Groupe>('/groupes', data).then(r => r.data),
  update: (id: number, data: Partial<Groupe>) =>
    apiClient.put<Groupe>(`/groupes/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    apiClient.delete(`/groupes/${id}`),
  getEleves: (id: number) =>
    apiClient.get<Eleve[]>(`/groupes/${id}/eleves`).then(r => r.data),
  addEleve: (id: number, eleveId: number) =>
    apiClient.post(`/groupes/${id}/eleves/${eleveId}`).then(r => r.data),
  removeEleve: (id: number, eleveId: number) =>
    apiClient.delete(`/groupes/${id}/eleves/${eleveId}`).then(r => r.data),
}

// ── Paiements ──────────────────────────────────────────────────────────────
export const paiementsApi = {
  list: (params?: { page?: number; statut?: string; mois?: string }) =>
    apiClient.get<PaginatedResponse<Paiement>>('/paiements', { params }).then(r => r.data),
  create: (data: Partial<Paiement>) =>
    apiClient.post<Paiement>('/paiements', data).then(r => r.data),
  markPaid: (id: number) =>
    apiClient.patch<Paiement>(`/paiements/${id}/payer`).then(r => r.data),
  verser: (id: number, montant_verse: number) =>
    apiClient.patch<Paiement>(`/paiements/${id}/verser`, { montant_verse }).then(r => r.data),
  genererMois: (mois: string) =>
    apiClient.post<import('@/types').GenererEcheancesResponse>('/paiements/generer-mois', { mois }).then(r => r.data),
}

// ── Caisse Journalière ─────────────────────────────────────────────────────
export const caisseApi = {
  getJour: (date_cloture?: string) =>
    apiClient.get<import('@/types').ClotureCaisseJour>('/caisse/jour', { params: { date_cloture } }).then(r => r.data),
  fermer: (data: { date_cloture?: string; total_especes_reel: number; notes?: string }) =>
    apiClient.post<import('@/types').ClotureCaisseJour>('/caisse/fermer', data).then(r => r.data),
  valider: (data: { date_cloture?: string }) =>
    apiClient.post<import('@/types').ClotureCaisseJour>('/caisse/valider', data).then(r => r.data),
}

// ── Présences ──────────────────────────────────────────────────────────────
export const presencesApi = {
  listByGroupe: (groupeId: number, date: string) =>
    apiClient.get<Presence[]>(`/presences`, { params: { groupe_id: groupeId, date } }).then(r => r.data),
  getGrilleMensuelle: (groupeId: number, mois: string) =>
    apiClient.get<import('@/types').GrilleMensuelle>(`/presences/grille-mensuelle`, { params: { groupe_id: groupeId, mois } }).then(r => r.data),
  save: (data: Presence[]) =>
    apiClient.post<void>('/presences/batch', data),
  deleteSeance: (groupeId: number, dateSeance: string) =>
    apiClient.delete<void>('/presences/seance', { params: { groupe_id: groupeId, date_seance: dateSeance } }),
}

// ── Emplois du Temps ───────────────────────────────────────────────────────
export const emploisApi = {
  list: () =>
    apiClient.get<Seance[]>('/emplois-du-temps').then(r => r.data),
  create: (data: Partial<Seance>) =>
    apiClient.post<Seance>('/emplois-du-temps', data).then(r => r.data),
  update: (id: number, data: Partial<Seance>) =>
    apiClient.put<Seance>(`/emplois-du-temps/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    apiClient.delete(`/emplois-du-temps/${id}`),
}

// ── Enseignants ────────────────────────────────────────────────────────────
export const enseignantsApi = {
  list: () =>
    apiClient.get<{ id: number; full_name: string; telephone: string | null; email: string | null; matiere: string | null }[]>('/enseignants').then(r => r.data),
  create: (data: { full_name: string; telephone?: string; email?: string; matiere?: string }) =>
    apiClient.post<{ id: number; full_name: string; telephone: string | null; email: string | null; matiere: string | null }>('/enseignants', data).then(r => r.data),
  update: (id: number, data: { full_name?: string; telephone?: string; email?: string; matiere?: string }) =>
    apiClient.patch<{ id: number; full_name: string; telephone: string | null; email: string | null; matiere: string | null }>(`/enseignants/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    apiClient.delete(`/enseignants/${id}`),
}

// ── Abonnement SaaS (14 jours d'essai & Soutien Pro) ────────────────────────
export const subscriptionApi = {
  get: () =>
    apiClient.get<import('@/types').SubscriptionInfo>('/subscription').then(r => r.data),
  activate: (code: string) =>
    apiClient.post<import('@/types').SubscriptionInfo>('/subscription/activate', { code }).then(r => r.data),
  getInstructions: () =>
    apiClient.get<import('@/types').PaymentInstructions>('/subscription/instructions').then(r => r.data),
}

// ── Super Admin Platform API ───────────────────────────────────────────────
export const adminApi = {
  login: (data: { email: string; password: string }) =>
    apiClient.post<import('@/types').AdminLoginResponse>('/admin/login', data).then(r => r.data),
  me: () =>
    apiClient.get<{ id: number; email: string; full_name: string }>('/admin/me').then(r => r.data),
  stats: () =>
    apiClient.get<import('@/types').AdminStats>('/admin/stats').then(r => r.data),
  centres: () =>
    apiClient.get<import('@/types').CentreAdminView[]>('/admin/centres').then(r => r.data),
  activateCentre: (id: number, data: { plan: string; duration_days: number; max_eleves: number; note?: string }) =>
    apiClient.post(`/admin/centres/${id}/activate`, data).then(r => r.data),
  toggleStatus: (id: number) =>
    apiClient.post(`/admin/centres/${id}/toggle-status`).then(r => r.data),
  vouchers: () =>
    apiClient.get<import('@/types').LicenseVoucher[]>('/admin/vouchers').then(r => r.data),
  createVouchers: (data: { plan: string; duration_days: number; max_eleves: number; count: number; note?: string }) =>
    apiClient.post<import('@/types').LicenseVoucher[]>('/admin/vouchers', data).then(r => r.data),
}


