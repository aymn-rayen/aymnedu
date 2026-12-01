import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { enseignantsApi } from '@/api'
import { GraduationCap, Phone, Mail, BookOpen, UserPlus, Trash2, Pencil } from 'lucide-react'

const schema = z.object({
  full_name: z.string().min(3, 'Requis (min 3 caractères)'),
  telephone: z.string().optional(),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  matiere: z.string().optional(),
})
type EnseignantForm = z.infer<typeof schema>

export default function EnseignantsPage() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const { data: enseignants, isLoading } = useQuery({
    queryKey: ['enseignants'],
    queryFn: enseignantsApi.list,
  })

  const { register, handleSubmit, reset, setValue, formState: { errors } } =
    useForm<EnseignantForm>({ resolver: zodResolver(schema) })

  const createMutation = useMutation({
    mutationFn: enseignantsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['enseignants'] })
      reset()
      setShowForm(false)
      setError('')
    },
    onError: (err: any) => {
      setError(err.response?.data?.detail || "Erreur lors de la création.")
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: EnseignantForm }) =>
      enseignantsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['enseignants'] })
      reset()
      setEditId(null)
      setShowForm(false)
      setError('')
    },
    onError: (err: any) => {
      setError(err.response?.data?.detail || "Erreur lors de la mise à jour.")
    },
  })

  const deleteMutation = useMutation({
    mutationFn: enseignantsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enseignants'] }),
  })

  const handleEdit = (e: { id: number; full_name: string; telephone: string | null; email: string | null; matiere: string | null }) => {
    setEditId(e.id)
    setValue('full_name', e.full_name)
    setValue('telephone', e.telephone ?? '')
    setValue('email', e.email ?? '')
    setValue('matiere', e.matiere ?? '')
    setShowForm(true)
    setError('')
  }

  const onSubmit = (data: EnseignantForm) => {
    if (editId) {
      updateMutation.mutate({ id: editId, data })
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#1E293B]">Enseignants</h1>
          <p className="text-slate-400 text-sm mt-1">
            {enseignants?.length ?? 0} enseignant{(enseignants?.length ?? 0) > 1 ? 's' : ''} enregistré{(enseignants?.length ?? 0) > 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => { setShowForm(v => !v); setEditId(null); reset(); setError('') }} className="btn-primary flex items-center gap-2">
          <UserPlus className="w-4 h-4" />
          Ajouter un enseignant
        </button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div className="card border-primary-500/20 animate-fadeIn">
          <h2 className="font-heading font-semibold text-[#1E293B] mb-1">
            {editId ? 'Modifier l\'enseignant' : 'Ajouter un enseignant'}
          </h2>
          <p className="text-xs text-slate-400 mb-4">Renseignez le nom, l'email, la matière et le numéro de téléphone du professeur.</p>

          {error && (
            <div className="mb-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Nom complet *</label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input className="input pl-10" placeholder="Nom et prénom de l'enseignant" {...register('full_name')} />
              </div>
              {errors.full_name && <p className="text-xs text-red-400 mt-1">{errors.full_name.message}</p>}
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input className="input pl-10" type="email" placeholder="Ex: enseignant@ecole.dz" {...register('email')} />
              </div>
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Matière enseignée</label>
              <div className="relative">
                <BookOpen className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input className="input pl-10" placeholder="Ex: Mathématiques, Physique…" {...register('matiere')} />
              </div>
            </div>

            <div>
              <label className="label">Numéro de téléphone</label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input className="input pl-10" type="tel" placeholder="Ex: 0555 123 456" {...register('telephone')} />
              </div>
            </div>

            <div className="sm:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setError(''); reset() }} className="btn-secondary">Annuler</button>
              <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary">
                {createMutation.isPending || updateMutation.isPending ? 'Enregistrement...' : editId ? 'Mettre à jour' : 'Ajouter'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Teachers list */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="table-header">Nom complet</th>
              <th className="table-header">Matière</th>
              <th className="table-header">Téléphone</th>
              <th className="table-header">Email</th>
              <th className="table-header">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="table-cell text-center text-slate-500 py-12">Chargement…</td></tr>
            ) : enseignants && enseignants.length > 0 ? (
              enseignants.map(e => (
                <tr key={e.id} className="table-row">
                  <td className="table-cell font-medium text-[#1E293B] flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary-500/20 border border-primary-500/30 flex items-center justify-center text-primary-400 font-bold text-xs">
                      {e.full_name[0].toUpperCase()}
                    </div>
                    {e.full_name}
                  </td>
                  <td className="table-cell text-slate-400">{e.matiere || <span className="text-slate-300 italic">—</span>}</td>
                  <td className="table-cell text-slate-400">{e.telephone || <span className="text-slate-300 italic">—</span>}</td>
                  <td className="table-cell text-slate-400">{e.email || <span className="text-slate-300 italic">—</span>}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(e)}
                        className="text-slate-500 hover:text-primary-400 transition-colors"
                        title="Modifier"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { if (confirm(`Supprimer ${e.full_name} ?`)) deleteMutation.mutate(e.id) }}
                        className="text-slate-600 hover:text-red-400 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-16 text-center">
                  <GraduationCap className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">Aucun enseignant enregistré. Cliquez sur <strong>"Ajouter un enseignant"</strong>.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
