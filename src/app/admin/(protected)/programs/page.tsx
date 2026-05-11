'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase-browser'
import type { Program } from '@/types'

const emptyForm = {
  name_en: '',
  name_tr: '',
  description_en: '',
  description_tr: '',
  icon: '🚀',
  display_order: 0,
  is_active: true,
}

type FormState = typeof emptyForm

export default function ProgramsAdminPage() {
  const [programs, setPrograms] = useState<Program[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState<FormState>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  const supabase = createClient()

  const fetchPrograms = useCallback(async () => {
    setLoading(true)
    const { data, error: err } = await supabase
      .from('programs')
      .select('*')
      .order('display_order', { ascending: true })
    if (err) setError(err.message)
    else setPrograms(data ?? [])
    setLoading(false)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchPrograms()
  }, [fetchPrograms])

  const notify = (msg: string, isError = false) => {
    if (isError) setError(msg)
    else setSuccess(msg)
    setTimeout(() => {
      setError('')
      setSuccess('')
    }, 3000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      name_en: form.name_en,
      name_tr: form.name_tr,
      description_en: form.description_en || null,
      description_tr: form.description_tr || null,
      icon: form.icon,
      display_order: Number(form.display_order),
      is_active: form.is_active,
    }

    if (editingId) {
      const { error: err } = await supabase
        .from('programs')
        .update(payload)
        .eq('id', editingId)
      if (err) notify(err.message, true)
      else {
        notify('Program updated.')
        resetForm()
      }
    } else {
      const { error: err } = await supabase.from('programs').insert(payload)
      if (err) notify(err.message, true)
      else {
        notify('Program added.')
        resetForm()
      }
    }

    setSaving(false)
    fetchPrograms()
  }

  const handleToggleActive = async (program: Program) => {
    const { error: err } = await supabase
      .from('programs')
      .update({ is_active: !program.is_active })
      .eq('id', program.id)
    if (err) notify(err.message, true)
    else fetchPrograms()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this program?')) return
    const { error: err } = await supabase.from('programs').delete().eq('id', id)
    if (err) notify(err.message, true)
    else {
      notify('Deleted.')
      fetchPrograms()
    }
  }

  const startEdit = (program: Program) => {
    setEditingId(program.id)
    setForm({
      name_en: program.name_en,
      name_tr: program.name_tr,
      description_en: program.description_en ?? '',
      description_tr: program.description_tr ?? '',
      icon: program.icon,
      display_order: program.display_order,
      is_active: program.is_active,
    })
    setShowForm(true)
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(false)
  }

  const inputClass =
    'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1'

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Programs</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage community and outreach programs.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
        >
          + Add Program
        </button>
      </div>

      {error && (
        <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {error}
        </p>
      )}
      {success && (
        <p className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2">
          {success}
        </p>
      )}

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Program' : 'New Program'}
          </h2>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className={labelClass}>Name (English)</label>
              <input
                type="text"
                required
                value={form.name_en}
                onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                className={inputClass}
                placeholder="e.g. NASA ACCP"
              />
            </div>
            <div>
              <label className={labelClass}>Name (Turkish)</label>
              <input
                type="text"
                required
                value={form.name_tr}
                onChange={(e) => setForm({ ...form, name_tr: e.target.value })}
                className={inputClass}
                placeholder="e.g. NASA ACCP"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Description (English)</label>
              <textarea
                rows={3}
                value={form.description_en}
                onChange={(e) =>
                  setForm({ ...form, description_en: e.target.value })
                }
                className={inputClass}
                placeholder="Brief description of the program (optional)"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Description (Turkish)</label>
              <textarea
                rows={3}
                value={form.description_tr}
                onChange={(e) =>
                  setForm({ ...form, description_tr: e.target.value })
                }
                className={inputClass}
                placeholder="Programın kısa açıklaması (isteğe bağlı)"
              />
            </div>
            <div>
              <label className={labelClass}>Icon (emoji)</label>
              <input
                type="text"
                required
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className={inputClass}
                placeholder="e.g. 🚀"
              />
            </div>
            <div>
              <label className={labelClass}>Display Order</label>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) =>
                  setForm({ ...form, display_order: Number(e.target.value) })
                }
                className={inputClass}
              />
            </div>
            <div className="flex items-center gap-3 mt-2">
              <input
                type="checkbox"
                id="program_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label
                htmlFor="program_active"
                className="text-sm font-medium text-gray-700"
              >
                Active
              </label>
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-lg"
              >
                {saving ? 'Saving…' : editingId ? 'Update' : 'Add'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500 text-sm">Loading…</div>
        ) : programs.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No programs yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Icon
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Name EN
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Name TR
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Description EN
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Order
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Active
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {programs.map((program) => (
                  <tr key={program.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-xl">{program.icon}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium max-w-[160px] truncate">
                      {program.name_en}
                    </td>
                    <td className="px-4 py-3 text-gray-700 max-w-[160px] truncate">
                      {program.name_tr}
                    </td>
                    <td className="px-4 py-3 text-gray-500 max-w-[240px] truncate">
                      {program.description_en ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-center">
                      {program.display_order}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleActive(program)}
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          program.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {program.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => startEdit(program)}
                          className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(program.id)}
                          className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
