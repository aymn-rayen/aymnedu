import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { groupesApi, enseignantsApi, elevesApi } from '@/api'
import type { Groupe } from '@/types'
import { BookOpen, Users, PlusCircle, Pencil, UserPlus, X, Trash2, Search, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { CYCLES, NIVEAUX_PAR_CYCLE, MATIERES_PAR_CYCLE, TYPES_COURS } from '@/constants/education'

const schema = z.object({
  nom: z.string().min(2, 'Requis'),
  cycle: z.string().min(1, 'Requis'),
  matiere: z.string().min(1, 'Requis'),
  niveau: z.string().min(1, 'Requis'),
  type_cours: z.string().optional().default('soutien_scolaire'),
  capacite_max: z.coerce.number().min(1, 'Min 1').max(60, 'Max 60'),
  tarif: z.coerce.number().min(0, 'Min 0 DA').default(2500),
  enseignant_id: z.coerce.number().optional().nullable(),
})
type GroupeForm = z.infer<typeof schema>

export default function GroupesPage() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingGroupe, setEditingGroupe] = useState<Groupe | null>(null)
  const [managingElevesGroupe, setManagingElevesGroupe] = useState<Groupe | null>(null)
  const [eleveSearch, setEleveSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Debounce: wait 350ms after the user stops typing before querying the API
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(eleveSearch.trim()), 350)
    return () => clearTimeout(timer)
  }, [eleveSearch])

  const { data: groupes, isLoading } = useQuery({
    queryKey: ['groupes'],
    queryFn: groupesApi.list,
  })

  const [filterSearch, setFilterSearch] = useState('')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 9

  const filteredGroupes = (groupes || []).filter(g => {
    if (!filterSearch.trim()) return true
    const q = filterSearch.toLowerCase()
    return (
      g.nom.toLowerCase().includes(q) ||
      (g.matiere && g.matiere.toLowerCase().includes(q)) ||
      (g.niveau && g.niveau.toLowerCase().includes(q)) ||
      (g.enseignant_nom && g.enseignant_nom.toLowerCase().includes(q))
    )
  })
  const totalPages = Math.ceil(filteredGroupes.length / PAGE_SIZE) || 1
  const paginatedGroupes = filteredGroupes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const { data: enseignants } = useQuery({
    queryKey: ['enseignants'],
    queryFn: enseignantsApi.list,
  })

  // Server-side search: only fires when the modal is open and ≥2 chars are typed
  const { data: searchResults, isFetching: isSearching } = useQuery({
    queryKey: ['eleves-search', debouncedSearch, managingElevesGroupe?.id],
    queryFn: () => elevesApi.search(debouncedSearch),
    enabled: !!managingElevesGroupe && debouncedSearch.length >= 2,
    staleTime: 10_000,
  })

  const { data: groupeEleves, isLoading: isLoadingGroupeEleves } = useQuery({
    queryKey: ['groupe-eleves', managingElevesGroupe?.id],
    queryFn: () => (managingElevesGroupe ? groupesApi.getEleves(managingElevesGroupe.id) : Promise.resolve([])),
    enabled: !!managingElevesGroupe,
  })

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<GroupeForm>({
      resolver: zodResolver(schema),
      defaultValues: {
        cycle: 'secondaire',
        type_cours: 'soutien_scolaire',
        capacite_max: 20,
        tarif: 2500,
      },
    })

  const selectedCycle = watch('cycle')

  const createMutation = useMutation({
    mutationFn: (data: GroupeForm) =>
      groupesApi.create({ ...data, enseignant_id: data.enseignant_id || null }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groupes'] })
      reset()
      setShowForm(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: GroupeForm }) =>
      groupesApi.update(id, { ...data, enseignant_id: data.enseignant_id || null }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groupes'] })
      reset()
      setEditingGroupe(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: groupesApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['groupes'] }),
  })

  const addEleveMutation = useMutation({
    mutationFn: ({ groupeId, eleveId }: { groupeId: number; eleveId: number }) =>
      groupesApi.addEleve(groupeId, eleveId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groupe-eleves', managingElevesGroupe?.id] })
      qc.invalidateQueries({ queryKey: ['groupes'] })
    },
  })

  const removeEleveMutation = useMutation({
    mutationFn: ({ groupeId, eleveId }: { groupeId: number; eleveId: number }) =>
      groupesApi.removeEleve(groupeId, eleveId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groupe-eleves', managingElevesGroupe?.id] })
      qc.invalidateQueries({ queryKey: ['groupes'] })
    },
  })

  const handleOpenEdit = (groupe: Groupe) => {
    setEditingGroupe(groupe)
    setShowForm(false)
    setValue('cycle', groupe.cycle || 'secondaire')
    setValue('type_cours', groupe.type_cours || 'soutien_scolaire')
    setValue('nom', groupe.nom)
    setValue('matiere', groupe.matiere)
    setValue('niveau', groupe.niveau)
    setValue('capacite_max', groupe.capacite_max)
    setValue('tarif', groupe.tarif ?? 2500)
    setValue('enseignant_id', groupe.enseignant_id ?? null)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingGroupe(null)
    reset()
  }

  const onSubmitForm = (data: GroupeForm) => {
    if (editingGroupe) {
      updateMutation.mutate({ id: editingGroupe.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  // Filter server search results to exclude already-enrolled students
  const enrolledIds = new Set(groupeEleves?.map(e => e.id) ?? [])
  const availableEleves = (searchResults ?? []).filter(e => !enrolledIds.has(e.id))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#1E293B]">Gestion des Groupes</h1>
          <p className="text-slate-400 text-sm mt-1">
            {groupes?.length ?? 0} groupe{(groupes?.length ?? 0) > 1 ? 's' : ''} configurés
          </p>
        </div>
        <button
          onClick={() => {
            if (showForm || editingGroupe) {
              handleCloseForm()
            } else {
              reset()
              setEditingGroupe(null)
              setShowForm(true)
            }
          }}
          className="btn-primary flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Nouveau groupe
        </button>
      </div>

      {/* Create / Edit Form */}
      {(showForm || editingGroupe) && (
        <div className="card border-primary-500/20 animate-fadeIn">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-heading font-semibold text-[#1E293B]">
              {editingGroupe ? `Modifier le groupe : ${editingGroupe.nom}` : 'Créer un nouveau groupe'}
            </h2>
            <button onClick={handleCloseForm} className="text-[#64748B] hover:text-[#1E293B]">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit(onSubmitForm)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label">Nom du groupe *</label>
              <input className="input" placeholder="Ex: Groupe Excellence 3AS" {...register('nom')} />
              {errors.nom && <p className="text-xs text-red-400 mt-1">{errors.nom.message}</p>}
            </div>

            <div>
              <label className="label">Type d'enseignement *</label>
              <select className="input" {...register('type_cours')}>
                {TYPES_COURS.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Cycle scolaire *</label>
              <select
                className="input font-medium"
                {...register('cycle')}
                onChange={e => {
                  setValue('cycle', e.target.value)
                  setValue('niveau', '')
                  setValue('matiere', '')
                }}
              >
                <option value="">Sélectionner le cycle...</option>
                {CYCLES.map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
              {errors.cycle && <p className="text-xs text-red-400 mt-1">{errors.cycle.message}</p>}
            </div>

            <div>
              <label className="label">Niveau *</label>
              <select className="input" {...register('niveau')} disabled={!selectedCycle}>
                <option value="">{selectedCycle ? 'Choisir le niveau...' : 'Sélectionner un cycle d\'abord'}</option>
                {(NIVEAUX_PAR_CYCLE[selectedCycle] || []).map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              {errors.niveau && <p className="text-xs text-red-400 mt-1">{errors.niveau.message}</p>}
            </div>

            <div>
              <label className="label">Matière *</label>
              <select className="input" {...register('matiere')} disabled={!selectedCycle}>
                <option value="">{selectedCycle ? 'Choisir la matière...' : 'Sélectionner un cycle d\'abord'}</option>
                {(MATIERES_PAR_CYCLE[selectedCycle] || []).map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              {errors.matiere && <p className="text-xs text-red-400 mt-1">{errors.matiere.message}</p>}
            </div>

            <div>
              <label className="label">Capacité max *</label>
              <input className="input" type="number" defaultValue={20} {...register('capacite_max')} />
              {errors.capacite_max && <p className="text-xs text-red-400 mt-1">{errors.capacite_max.message}</p>}
            </div>

            <div>
              <label className="label">Tarif mensuel officiel (DZD) *</label>
              <input className="input font-semibold text-emerald-600" type="number" step="100" defaultValue={2500} {...register('tarif')} />
              {errors.tarif && <p className="text-xs text-red-400 mt-1">{errors.tarif.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="label">Enseignant assigné</label>
              <select className="input" {...register('enseignant_id')}>
                <option value="">— Sans enseignant —</option>
                {enseignants?.map(e => (
                  <option key={e.id} value={e.id}>{e.full_name}</option>
                ))}
              </select>
              {(!enseignants || enseignants.length === 0) && (
                <p className="text-xs text-slate-500 mt-1">Aucun enseignant disponible — ajoutez-en d'abord dans la page Enseignants.</p>
              )}
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex gap-3 justify-end">
              <button type="button" onClick={handleCloseForm} className="btn-secondary">Annuler</button>
              <button type="submit" disabled={isSubmitting || createMutation.isPending || updateMutation.isPending} className="btn-primary">
                {editingGroupe
                  ? (updateMutation.isPending ? 'Modification...' : 'Enregistrer les modifications')
                  : (createMutation.isPending ? 'Création...' : 'Créer le groupe')}
              </button>
            </div>
          </form>
          {(createMutation.isError || updateMutation.isError) && (
            <p className="text-xs text-red-400 mt-2">Erreur lors de l'enregistrement. Vérifiez les champs.</p>
          )}
        </div>
      )}

      {/* Search filter */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
        <input
          className="input pl-10"
          placeholder="Rechercher un groupe (nom, matière, niveau, enseignant)..."
          value={filterSearch}
          onChange={e => { setFilterSearch(e.target.value); setPage(1) }}
        />
      </div>

      {/* Group cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card animate-pulse space-y-3">
                <div className="h-4 bg-white/5 rounded w-3/4" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
                <div className="h-2 bg-white/5 rounded-full" />
              </div>
            ))
          : paginatedGroupes.map(g => {
              const pct = Math.round(((g.nombre_eleves ?? 0) / (g.capacite_max || 1)) * 100)
              const colorBar = pct >= 90 ? 'bg-amber-500' : 'bg-primary-500'
              return (
                <div key={g.id} className="card hover:border-primary-500/20 transition-colors group relative flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-semibold text-[#1E293B] text-sm">{g.nom}</h3>
                          {g.cycle && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-50 text-[#2563EB] border border-blue-200 capitalize">
                              {g.cycle}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{g.matiere} · {g.niveau}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(g)}
                          className="p-1 text-slate-400 hover:text-primary-400 transition-colors"
                          title="Modifier le groupe"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => { if (confirm(`Supprimer le groupe "${g.nom}" ?`)) deleteMutation.mutate(g.id) }}
                          className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs mb-3">
                      <p className="text-slate-400">
                        Professeur : <span className="text-[#1E293B] font-medium">{g.enseignant_nom ?? 'Non assigné'}</span>
                      </p>
                      <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {(g.tarif ?? 2500).toLocaleString('fr-DZ')} DA/mois
                      </span>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Users className="w-3 h-3" /> {g.nombre_eleves}/{g.capacite_max} places
                        </span>
                        <span className={pct >= 90 ? 'text-amber-400' : 'text-primary-400'}>{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${colorBar} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setManagingElevesGroupe(g)}
                    className="btn-secondary text-xs w-full flex items-center justify-center gap-1.5 py-2 mt-2"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Gérer les élèves ({g.nombre_eleves ?? 0})
                  </button>
                </div>
              )
            })
        }

        {!isLoading && filteredGroupes.length === 0 && (
          <div className="col-span-3 py-16 text-center">
            <BookOpen className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">
              {filterSearch ? `Aucun groupe ne correspond à "${filterSearch}".` : 'Aucun groupe créé. Cliquez sur "Nouveau groupe" pour commencer.'}
            </p>
          </div>
        )}
      </div>

      {/* Pagination bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-[#E2E8F0] bg-slate-50">
          <span className="text-xs text-slate-400">
            Page {page} sur {totalPages} ({filteredGroupes.length} groupe{filteredGroupes.length > 1 ? 's' : ''})
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn-secondary py-1 px-2.5 text-xs flex items-center gap-1 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Précédent
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="btn-secondary py-1 px-2.5 text-xs flex items-center gap-1 disabled:opacity-40"
            >
              Suivant <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Modal: Managing Students in Group */}
      {managingElevesGroupe && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden animate-fadeIn text-[#1E293B]">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50">
              <div>
                <h2 className="text-lg font-bold text-[#1E293B] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#2563EB]" />
                  Gestion des Élèves — {managingElevesGroupe.nom}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  {managingElevesGroupe.matiere} · {managingElevesGroupe.niveau} | {groupeEleves?.length ?? 0}/{managingElevesGroupe.capacite_max} élèves inscrits
                </p>
              </div>
              <button
                onClick={() => { setManagingElevesGroupe(null); setEleveSearch(''); setDebouncedSearch('') }}
                className="text-[#64748B] hover:text-[#1E293B] p-1 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Enrolled Students List */}
              <div>
                <h3 className="text-sm font-semibold text-[#1E293B] mb-3">Élèves actuellement dans ce groupe :</h3>
                {isLoadingGroupeEleves ? (
                  <p className="text-xs text-[#64748B]">Chargement des élèves...</p>
                ) : !groupeEleves || groupeEleves.length === 0 ? (
                  <div className="p-4 bg-slate-50 border border-[#E2E8F0] rounded-xl text-center text-xs text-[#64748B]">
                    Aucun élève inscrit dans ce groupe pour le moment.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {groupeEleves.map(e => (
                      <div key={e.id} className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-[#E2E8F0] p-3 rounded-xl transition-colors">
                        <div>
                          <p className="text-sm font-medium text-[#1E293B]">{e.prenom} {e.nom}</p>
                          <p className="text-xs text-[#64748B]">{e.niveau} · {e.telephone_responsable}</p>
                        </div>
                        <button
                          onClick={() => removeEleveMutation.mutate({ groupeId: managingElevesGroupe.id, eleveId: e.id })}
                          disabled={removeEleveMutation.isPending}
                          className="text-[#64748B] hover:text-red-600 text-xs px-2 py-1 rounded hover:bg-red-50 transition-colors"
                          title="Retirer du groupe"
                        >
                          Retirer
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add New Students Section */}
              <div className="border-t border-[#E2E8F0] pt-4">
                <h3 className="text-sm font-semibold text-[#1E293B] mb-3">Ajouter un élève au groupe :</h3>
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
                  <input
                    className="input pl-10 text-xs py-2"
                    placeholder="Taper au moins 2 lettres du nom ou prénom..."
                    value={eleveSearch}
                    onChange={e => { setEleveSearch(e.target.value) }}
                    autoComplete="off"
                  />
                  {isSearching && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] animate-spin" />
                  )}
                </div>

                {debouncedSearch.length < 2 ? (
                  <p className="text-xs text-[#64748B] italic">✏️ Tapez au moins 2 caractères pour rechercher un élève dans le centre.</p>
                ) : isSearching ? (
                  <p className="text-xs text-[#64748B]">Recherche en cours...</p>
                ) : availableEleves.length === 0 ? (
                  <p className="text-xs text-[#64748B] italic">Aucun élève trouvé pour «&nbsp;{debouncedSearch}&nbsp;» (ou tous sont déjà inscrits).</p>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                    {availableEleves.map(e => (
                      <div key={e.id} className="flex items-center justify-between p-2 hover:bg-slate-50 border border-transparent hover:border-[#E2E8F0] rounded-lg text-xs">
                        <span className="text-[#1E293B] font-medium">{e.prenom} {e.nom} <span className="text-[#64748B]">({e.niveau})</span></span>
                        <button
                          onClick={() => addEleveMutation.mutate({ groupeId: managingElevesGroupe.id, eleveId: e.id })}
                          disabled={addEleveMutation.isPending || (groupeEleves?.length ?? 0) >= managingElevesGroupe.capacite_max}
                          className="btn-primary py-1 px-3 text-xs disabled:opacity-50"
                        >
                          {addEleveMutation.isPending ? '...' : '+ Ajouter'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#E2E8F0] flex justify-end bg-slate-50">
              <button
                onClick={() => { setManagingElevesGroupe(null); setEleveSearch(''); setDebouncedSearch('') }}
                className="btn-secondary text-xs px-5"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
