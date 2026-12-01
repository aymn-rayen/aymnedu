import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api'
import { setAccessToken } from '@/api/client'
import type { CentreAdminView, LicenseVoucher, AdminStats } from '@/types'
import {
  ShieldAlert, Lock, Mail, CheckCircle2, AlertTriangle, Clock,
  Copy, Check, PlusCircle, LogOut, RefreshCw,
  Search, Sparkles, Building2, Ticket, CheckSquare, XCircle
} from 'lucide-react'

export default function SuperAdminPage() {
  const queryClient = useQueryClient()

  // Admin Auth state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [adminEmail, setAdminEmail] = useState('admin@aymnedu.dz')
  const [adminPassword, setAdminPassword] = useState('admin123456')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(false)

  // Navigation tab
  const [activeTab, setActiveTab] = useState<'centres' | 'vouchers'>('centres')
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  // Voucher generator form state
  const [voucherPlan, setVoucherPlan] = useState<'pro' | 'starter'>('pro')
  const [voucherDays, setVoucherDays] = useState(30)
  const [voucherMaxEleves, setVoucherMaxEleves] = useState(500)
  const [voucherCount, setVoucherCount] = useState(1)
  const [voucherNote, setVoucherNote] = useState('')
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)

  const showNotification = (msg: string) => {
    setActionSuccess(msg)
    setTimeout(() => setActionSuccess(null), 4000)
  }

  // Handle Admin Login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthLoading(true)
    setAuthError(null)
    try {
      const data = await adminApi.login({ email: adminEmail.trim(), password: adminPassword })
      setAccessToken(data.access_token)
      setIsAdminLoggedIn(true)
    } catch (err: any) {
      setAuthError(err?.response?.data?.detail || 'Identifiants super-admin invalides.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleAdminLogout = () => {
    setAccessToken(null)
    setIsAdminLoggedIn(false)
  }

  // Queries (enabled only when logged in)
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: adminApi.stats,
    enabled: isAdminLoggedIn,
  })

  const { data: centres = [], isLoading: centresLoading, refetch: refetchCentres } = useQuery<CentreAdminView[]>({
    queryKey: ['admin-centres'],
    queryFn: adminApi.centres,
    enabled: isAdminLoggedIn,
  })

  const { data: vouchers = [], isLoading: vouchersLoading, refetch: refetchVouchers } = useQuery<LicenseVoucher[]>({
    queryKey: ['admin-vouchers'],
    queryFn: adminApi.vouchers,
    enabled: isAdminLoggedIn,
  })

  // Mutations
  const activateMutation = useMutation({
    mutationFn: ({ id, days, note }: { id: number; days: number; note: string }) =>
      adminApi.activateCentre(id, { plan: 'pro', duration_days: days, max_eleves: 500, note }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-centres'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      showNotification(`Abonnement prolongé de ${variables.days} jours pour le centre #${variables.id} !`)
    },
  })

  const toggleStatusMutation = useMutation({
    mutationFn: (id: number) => adminApi.toggleStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-centres'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      showNotification('Statut du centre mis à jour.')
    },
  })

  const createVouchersMutation = useMutation({
    mutationFn: () =>
      adminApi.createVouchers({
        plan: voucherPlan,
        duration_days: voucherDays,
        max_eleves: voucherMaxEleves,
        count: voucherCount,
        note: voucherNote.trim() || undefined,
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin-vouchers'] })
      setVoucherNote('')
      showNotification(`${data.length} coupon(s) de licence généré(s) avec succès !`)
    },
  })

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedCode(text)
    setTimeout(() => setCopiedCode(null), 2500)
  }

  // Filtered centres
  const filteredCentres = centres.filter((c) => {
    const q = searchQuery.toLowerCase()
    return c.nom.toLowerCase().includes(q) || (c.wilaya && c.wilaya.toLowerCase().includes(q))
  })

  // ── Unauthenticated State: Login Screen ──────────────────────────────────
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#1E293B]">
        <div className="relative w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-8 shadow-xl">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 mb-4 shadow-xs">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-[#1E293B]">Espace Super-Admin</h1>
            <p className="text-xs text-amber-700 font-semibold mt-1">Accès réservé à l'éditeur AymnEDU</p>
          </div>

          {authError && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-500" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="label">Email Administrateur</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
                <input
                  type="email"
                  required
                  className="input pl-10"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="label">Mot de passe Super-Admin</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
                <input
                  type="password"
                  required
                  className="input pl-10 font-mono"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="btn-primary w-full mt-6 py-2.5 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {authLoading ? 'Vérification…' : 'Accéder au Back-Office'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E2E8F0] text-center">
            <span className="text-[11px] text-[#64748B]">
              Identifiants par défaut : <code className="text-[#1E293B] font-semibold">admin@aymnedu.dz / admin123456</code>
            </span>
          </div>
        </div>
      </div>
    )
  }

  // ── Authenticated State: Control Center ──────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] p-6 md:p-8">
      {/* Toast Notification */}
      {actionSuccess && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-emerald-500 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Header bar */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-[#1E293B]">AymnEDU Control Center</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                SUPER-ADMIN
              </span>
            </div>
            <p className="text-xs text-[#64748B]">Gestion centrale des clients, abonnements et coupons de licence</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              refetchStats()
              refetchCentres()
              refetchVouchers()
              showNotification('Données actualisées !')
            }}
            className="btn-secondary text-xs flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Actualiser
          </button>
          <button
            onClick={handleAdminLogout}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            Quitter
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6 pt-6">
        {/* KPI Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
            <span className="text-[11px] text-[#64748B] block font-medium">Total Écoles</span>
            <span className="text-2xl font-bold text-[#1E293B] mt-1 block">
              {statsLoading ? '—' : stats?.total_centres ?? 0}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 shadow-xs">
            <span className="text-[11px] text-amber-800 block font-medium">Essais Actifs</span>
            <span className="text-2xl font-bold text-amber-900 mt-1 block">
              {statsLoading ? '—' : stats?.active_trials ?? 0}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 shadow-xs">
            <span className="text-[11px] text-emerald-800 block font-medium">Abonnés Pro</span>
            <span className="text-2xl font-bold text-emerald-900 mt-1 block">
              {statsLoading ? '—' : stats?.active_paid ?? 0}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200 shadow-xs">
            <span className="text-[11px] text-red-800 block font-medium">Expirés</span>
            <span className="text-2xl font-bold text-red-900 mt-1 block">
              {statsLoading ? '—' : stats?.expired_centres ?? 0}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 shadow-xs">
            <span className="text-[11px] text-blue-800 block font-medium">Total Élèves</span>
            <span className="text-2xl font-bold text-blue-900 mt-1 block">
              {statsLoading ? '—' : stats?.total_eleves ?? 0}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 shadow-xs">
            <span className="text-[11px] text-indigo-800 block font-medium">MRR Estimé</span>
            <span className="text-xl font-extrabold text-indigo-950 mt-1 block">
              {statsLoading ? '—' : `${(stats?.mrr_estime_dzd ?? 0).toLocaleString('fr-DZ')} DA`}
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <button
            onClick={() => setActiveTab('centres')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === 'centres'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'bg-white text-[#64748B] hover:text-[#1E293B] hover:bg-slate-50 border border-[#E2E8F0]'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Établissements Clients ({centres.length})
          </button>
          <button
            onClick={() => setActiveTab('vouchers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === 'vouchers'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'bg-white text-[#64748B] hover:text-[#1E293B] hover:bg-slate-50 border border-[#E2E8F0]'
            }`}
          >
            <Ticket className="w-4 h-4" />
            Générateur de Licences ({vouchers.length})
          </button>
        </div>

        {/* ── TAB 1: CENTRES MANAGEMENT ───────────────────────────────────── */}
        {activeTab === 'centres' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  placeholder="Rechercher par nom d'école ou wilaya…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-9 text-xs"
                />
              </div>
              <span className="text-xs text-[#64748B]">
                Affichage de {filteredCentres.length} sur {centres.length} centre(s)
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
              <table className="w-full text-left text-xs text-[#1E293B]">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B] border-b border-[#E2E8F0] font-semibold">
                  <tr>
                    <th className="px-4 py-3.5">Centre & Localisation</th>
                    <th className="px-4 py-3.5">Contact</th>
                    <th className="px-4 py-3.5">Élèves</th>
                    <th className="px-4 py-3.5">Statut</th>
                    <th className="px-4 py-3.5">Échéance</th>
                    <th className="px-4 py-3.5 text-right">Actions de Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {centresLoading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-[#64748B]">
                        Chargement des établissements…
                      </td>
                    </tr>
                  ) : filteredCentres.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-[#64748B]">
                        Aucun établissement trouvé.
                      </td>
                    </tr>
                  ) : (
                    filteredCentres.map((centre) => {
                      const isTrial = centre.subscription_status === 'trial'
                      const isActive = centre.subscription_status === 'active'

                      return (
                        <tr key={centre.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-3.5">
                            <span className="font-bold text-[#1E293B] block text-sm">{centre.nom}</span>
                            <span className="text-[11px] text-[#64748B]">
                              Wilaya : {centre.wilaya || 'Non spécifiée'} • ID #{centre.id}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[#64748B]">
                            {centre.telephone || '—'}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-semibold text-[#1E293B]">{centre.total_eleves}</span>
                            <span className="text-[11px] text-[#64748B]"> / {centre.max_eleves}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            {isActive ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Soutien Pro
                              </span>
                            ) : isTrial ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                <Clock className="w-3 h-3 text-amber-600" /> Essai 14j
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                                <AlertTriangle className="w-3 h-3 text-red-600" /> Expiré
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#64748B]">
                            {centre.subscription_expires_at
                              ? new Date(centre.subscription_expires_at).toLocaleDateString('fr-DZ')
                              : centre.trial_ends_at
                              ? new Date(centre.trial_ends_at).toLocaleDateString('fr-DZ')
                              : '—'}
                          </td>
                          <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              onClick={() =>
                                activateMutation.mutate({
                                  id: centre.id,
                                  days: 30,
                                  note: 'Validation BaridiMob/CCP 1 mois',
                                })
                              }
                              title="Valider virement 1 mois (4 500 DA)"
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors shadow-2xs"
                            >
                              +30 j (Pro)
                            </button>
                            <button
                              onClick={() =>
                                activateMutation.mutate({
                                  id: centre.id,
                                  days: 365,
                                  note: 'Validation virement Annuel (45 000 DA)',
                                })
                              }
                              title="Valider virement 1 an"
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors shadow-2xs"
                            >
                              +1 an
                            </button>
                            <button
                              onClick={() => toggleStatusMutation.mutate(centre.id)}
                              title={centre.is_active ? 'Suspendre ce centre' : 'Réactiver ce centre'}
                              className={`p-1.5 rounded-lg text-xs font-semibold border transition-colors shadow-2xs ${
                                centre.is_active
                                  ? 'text-red-600 bg-red-50 border-red-200 hover:bg-red-100'
                                  : 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                              }`}
                            >
                              {centre.is_active ? <XCircle className="w-3.5 h-3.5" /> : <CheckSquare className="w-3.5 h-3.5" />}
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── TAB 2: VOUCHERS GENERATION ──────────────────────────────────── */}
        {activeTab === 'vouchers' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Voucher Generator Form */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
                <Ticket className="w-5 h-5 text-[#2563EB]" />
                <h3 className="font-bold text-[#1E293B] text-sm">Générer un Coupon de Licence</h3>
              </div>

              <div>
                <label className="label mb-1">Durée & Forfait</label>
                <select
                  value={voucherDays}
                  onChange={(e) => {
                    const days = parseInt(e.target.value)
                    setVoucherDays(days)
                    setVoucherPlan('pro')
                    setVoucherMaxEleves(days >= 300 ? 2000 : 500)
                  }}
                  className="input text-xs"
                >
                  <option value={30}>Soutien Pro — 1 Mois (30 jours, 500 élèves)</option>
                  <option value={90}>Soutien Pro — 3 Mois (90 jours, 500 élèves)</option>
                  <option value={365}>Soutien Pro — 1 An (365 jours, 2 000 élèves)</option>
                </select>
              </div>

              <div>
                <label className="label mb-1">Nombre de coupons</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={voucherCount}
                  onChange={(e) => setVoucherCount(Math.max(1, parseInt(e.target.value) || 1))}
                  className="input text-xs"
                />
              </div>

              <div>
                <label className="label mb-1">
                  Note / Référence Client (facultatif)
                </label>
                <input
                  type="text"
                  placeholder="Référence ou motif du règlement..."
                  value={voucherNote}
                  onChange={(e) => setVoucherNote(e.target.value)}
                  className="input text-xs"
                />
              </div>

              <button
                type="button"
                onClick={() => createVouchersMutation.mutate()}
                disabled={createVouchersMutation.isPending}
                className="btn-primary w-full py-2.5 text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <PlusCircle className="w-4 h-4" />
                {createVouchersMutation.isPending ? 'Génération…' : 'Créer les Coupons à Usage Unique'}
              </button>
            </div>

            {/* List of generated vouchers */}
            <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h3 className="font-bold text-[#1E293B] text-sm">Registre des Coupons Disponibles & Utilisés</h3>
                </div>
                <span className="text-xs text-[#64748B]">{vouchers.length} coupon(s)</span>
              </div>

              <div className="overflow-y-auto max-h-[500px] space-y-2.5 pr-1">
                {vouchersLoading ? (
                  <p className="text-xs text-[#64748B] text-center py-6">Chargement des coupons…</p>
                ) : vouchers.length === 0 ? (
                  <p className="text-xs text-[#64748B] text-center py-6">
                    Aucun coupon créé pour le moment. Utilisez le formulaire ci-contre.
                  </p>
                ) : (
                  vouchers.map((voucher) => (
                    <div
                      key={voucher.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                        voucher.is_redeemed
                          ? 'bg-slate-50 border-[#E2E8F0] opacity-60'
                          : 'bg-emerald-50/40 border-emerald-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#1E293B] select-all">
                            {voucher.code}
                          </span>
                          {voucher.is_redeemed ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200 text-[#64748B]">
                              Consommé
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              Valide ({voucher.duration_days}j)
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#64748B] mt-1">
                          {voucher.is_redeemed ? (
                            <span>
                              Utilisé par : <strong className="text-[#1E293B]">{voucher.redeemed_by_centre_nom || `Centre #${voucher.redeemed_by_centre_id}`}</strong> le{' '}
                              {voucher.redeemed_at ? new Date(voucher.redeemed_at).toLocaleDateString('fr-DZ') : ''}
                            </span>
                          ) : (
                            <span>
                              Forfait {voucher.plan.toUpperCase()} • Max {voucher.max_eleves} élèves •{' '}
                              {voucher.note || 'Sans note'}
                            </span>
                          )}
                        </p>
                      </div>

                      {!voucher.is_redeemed && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(voucher.code)}
                          className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5"
                          title="Copier le code pour l'envoyer au client (WhatsApp/Email)"
                        >
                          {copiedCode === voucher.code ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700 font-bold">Copié !</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                              <span>Copier</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
