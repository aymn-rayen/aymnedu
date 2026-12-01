// ===== Auth =====
export interface User {
  id: number
  email: string
  full_name: string
  role: 'directeur' | 'secretaire'
  centre_id: number
  is_active: boolean
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface LoginRequest {
  email: string
  password: string
}

// Role-based login
export interface LoginRoleRequest {
  centre_id: number
  role: string
  password: string
  user_id?: number
}

export interface CentreSearchResult {
  id: number
  nom: string
  wilaya?: string
}

export interface CentreRoleUser {
  id: number
  full_name: string
  role: string
}

export interface Utilisateur {
  id: number
  email: string
  full_name: string
  role: string
  is_active: boolean
}

export interface CreateUtilisateurRequest {
  full_name: string
  email: string
  password: string
  role: string
}

export interface RegisterRequest {
  nom_centre: string
  wilaya?: string
  telephone?: string
  full_name: string
  email: string
  password: string
}

// ===== Centre =====
export interface Centre {
  id: number
  nom: string
  adresse: string
  wilaya: string
  telephone: string
  subscription_plan: 'starter' | 'medium' | 'enterprise'
  is_active: boolean
  created_at: string
}

// ===== Elève =====
export interface Eleve {
  id: number
  centre_id: number
  prenom: string
  nom: string
  telephone_responsable: string
  cycle?: string | null
  niveau: string
  filiere?: string | null
  date_inscription: string
  statut: 'actif' | 'inactif'
}

export interface CreateEleveRequest {
  prenom: string
  nom: string
  telephone_responsable: string
  cycle?: string | null
  niveau: string
  filiere?: string | null
}

export interface InscriptionCompleteRequest {
  prenom: string
  nom: string
  telephone_responsable?: string
  cycle?: string | null
  niveau?: string
  filiere?: string | null
  groupe_ids: number[]
  encaisser_maintenant: boolean
  montant_verse?: number
  mode_reglement?: 'especes' | 'baridimob' | 'cheque' | 'virement' | string
  mois?: string
}

export interface InscriptionCompleteResponse {
  eleve: Eleve
  groupes_inscrits: EleveGroupeSummary[]
  total_tarif: number
  total_verse: number
  reste_a_payer: number
  recu_numero?: string | null
}

// ===== Génération Mensuelle Échéances =====
export interface GenererEcheancesResponse {
  mois: string
  creances_creees: number
  deja_existantes: number
  montant_total_nouveau: number
  message: string
}

// ===== Clôture de Caisse Journalière =====
export interface VersementDetail {
  id: number
  recu_numero: string
  montant: number
  mode_reglement: string
  date_versement: string
  recu_par_nom?: string
  eleve_nom?: string
  groupe_nom?: string
}

export interface ClotureCaisseJour {
  date_cloture: string
  statut: 'ouverte' | 'en_attente_validation' | 'validee'
  total_especes_theorique: number
  total_baridimob_theorique: number
  total_theorique: number
  total_especes_reel?: number | null
  ecart?: number | null
  nb_versements: number
  notes?: string | null
  ferme_par_nom?: string | null
  valide_par_nom?: string | null
  date_fermeture?: string | null
  date_validation?: string | null
  versements: VersementDetail[]
}

// ===== Quick Cashier (Ctrl + K) =====
export interface EleveGroupeSummary {
  id: number
  nom: string
  type_cours?: string | null
  cycle?: string | null
  matiere?: string
  niveau?: string
  filiere?: string | null
}

export interface EleveUnpaidPaiement {
  id: number
  groupe_id: number
  groupe_nom: string
  mois: string
  montant: number
  montant_verse: number
  reste: number
  statut: 'impaye' | 'partiel' | string
}

export interface EleveQuickSummary {
  id: number
  prenom: string
  nom: string
  cycle?: string | null
  niveau?: string
  filiere?: string | null
  telephone_responsable?: string
  statut: string
  groupes: EleveGroupeSummary[]
  total_reste_du: number
  impayes: EleveUnpaidPaiement[]
}

// ===== Groupe =====
export interface Groupe {
  id: number
  centre_id: number
  nom: string
  type_cours?: string | null
  cycle?: string | null
  matiere: string
  niveau: string
  filiere?: string | null
  capacite_max: number
  tarif: number
  nombre_eleves: number
  enseignant_id: number | null
  enseignant_nom?: string
}

// ===== Paiement =====
export interface Paiement {
  id: number
  centre_id: number
  eleve_id: number
  eleve_nom?: string
  groupe_id: number
  groupe_nom?: string
  montant: number
  montant_verse: number   // montant déjà encaissé
  mois: string
  statut: 'paye' | 'impaye' | 'partiel'
  date_paiement?: string
  recu_numero?: string
}

// ===== Présence =====
export interface Presence {
  id?: number | null
  groupe_id: number
  eleve_id: number
  eleve_nom?: string
  date_seance: string
  statut: 'present' | 'absent' | 'retard'
  minutes_retard?: number
}

export interface EleveGrillePresence {
  eleve_id: number
  eleve_nom: string
  matricule: string
  telephone?: string | null
  seances: Record<string, 'present' | 'absent' | 'retard' | null>
  nb_presents: number
  nb_absents: number
  nb_retards: number
  taux_presence: number
}

export interface GrilleMensuelle {
  groupe_id: number
  groupe_nom: string
  matiere?: string | null
  niveau?: string | null
  mois: string
  dates: string[]
  eleves: EleveGrillePresence[]
  total_eleves: number
}

// ===== Emploi du Temps =====
export interface Seance {
  id: number
  centre_id: number
  groupe_id: number
  groupe_nom?: string
  salle: string
  enseignant_id: number
  enseignant_nom?: string
  jour_semaine: 'dimanche' | 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi'
  heure_debut: string
  heure_fin: string
}

// ===== Pagination =====
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
  pages: number
}

// ===== Dashboard Stats =====
export interface DashboardStats {
  total_eleves: number
  eleves_actifs: number
  total_groupes: number
  paiements_du_mois: number
  montant_encaisse: number
  impayes_du_mois: number
  taux_presence_hebdo: number
}

// ===== Subscription (Abonnement SaaS) =====
export interface SubscriptionInfo {
  centre_id: number
  nom_centre: string
  subscription_plan: 'starter' | 'pro'
  subscription_status: 'trial' | 'active' | 'expired' | 'suspended'
  trial_ends_at?: string
  subscription_expires_at?: string
  days_remaining: number
  is_expired: boolean
  can_write: boolean
  max_eleves: number
  current_eleves: number
  tarif_mensuel_dzd: number
}

export interface PaymentInstructions {
  montant_mensuel_dzd: number
  nom_beneficiaire: string
  ccp_compte: string
  baridimob_rip: string
  instructions: string
  contact_support: string
}

// ===== Super Admin Platform =====
export interface AdminStats {
  total_centres: number
  active_trials: number
  active_paid: number
  expired_centres: number
  total_eleves: number
  mrr_estime_dzd: number
}

export interface CentreAdminView {
  id: number
  nom: string
  wilaya?: string
  telephone?: string
  subscription_plan: string
  subscription_status: string
  trial_ends_at?: string
  subscription_expires_at?: string
  max_eleves: number
  is_active: boolean
  created_at?: string
  total_eleves: number
}

export interface LicenseVoucher {
  id: number
  code: string
  plan: string
  duration_days: number
  max_eleves: number
  is_redeemed: boolean
  redeemed_by_centre_id?: number
  redeemed_by_centre_nom?: string
  redeemed_at?: string
  created_at?: string
  note?: string
}

export interface AdminLoginResponse {
  access_token: string
  token_type: string
  admin_name: string
  admin_email: string
}
