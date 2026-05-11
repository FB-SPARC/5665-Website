"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { Award } from "@/types";

const emptyForm = {
  title_en: "",
  title_tr: "",
  event_en: "",
  event_tr: "",
  year: new Date().getFullYear(),
  category_en: "",
  category_tr: "",
  display_order: 0,
  is_active: true,
};

type FormState = typeof emptyForm;

export default function AwardsAdminPage() {
  const [awards, setAwards] = useState<Award[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const supabase = createClient();

  const fetchAwards = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("awards")
      .select("*")
      .order("year", { ascending: false })
      .order("display_order", { ascending: true });
    if (err) setError(err.message);
    else setAwards(data ?? []);
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    fetchAwards();
  }, [fetchAwards]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const notify = (msg: string, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => {
      setError("");
      setSuccess("");
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      title_en: form.title_en,
      title_tr: form.title_tr,
      event_en: form.event_en,
      event_tr: form.event_tr,
      year: Number(form.year),
      category_en: form.category_en || null,
      category_tr: form.category_tr || null,
      display_order: Number(form.display_order),
      is_active: form.is_active,
    };

    if (editingId) {
      const { error: err } = await supabase
        .from("awards")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Award updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase.from("awards").insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Award added.");
        resetForm();
      }
    }

    setSaving(false);
    fetchAwards();
  };

  const handleToggleActive = async (award: Award) => {
    const { error: err } = await supabase
      .from("awards")
      .update({ is_active: !award.is_active })
      .eq("id", award.id);
    if (err) notify(err.message, true);
    else fetchAwards();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this award?")) return;
    const { error: err } = await supabase.from("awards").delete().eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchAwards();
    }
  };

  const startEdit = (award: Award) => {
    setEditingId(award.id);
    setForm({
      title_en: award.title_en,
      title_tr: award.title_tr,
      event_en: award.event_en,
      event_tr: award.event_tr,
      year: award.year,
      category_en: award.category_en ?? "",
      category_tr: award.category_tr ?? "",
      display_order: award.display_order,
      is_active: award.is_active,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const inputClass =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Awards</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage team awards and achievements.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
        >
          + Add Award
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
            {editingId ? "Edit Award" : "New Award"}
          </h2>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className={labelClass}>Title (English)</label>
              <input
                type="text"
                required
                value={form.title_en}
                onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                className={inputClass}
                placeholder="e.g. Chairman's Award"
              />
            </div>
            <div>
              <label className={labelClass}>Title (Turkish)</label>
              <input
                type="text"
                required
                value={form.title_tr}
                onChange={(e) => setForm({ ...form, title_tr: e.target.value })}
                className={inputClass}
                placeholder="e.g. Başkan Ödülü"
              />
            </div>
            <div>
              <label className={labelClass}>Event (English)</label>
              <input
                type="text"
                required
                value={form.event_en}
                onChange={(e) => setForm({ ...form, event_en: e.target.value })}
                className={inputClass}
                placeholder="e.g. FIRST Turkey Regional"
              />
            </div>
            <div>
              <label className={labelClass}>Event (Turkish)</label>
              <input
                type="text"
                required
                value={form.event_tr}
                onChange={(e) => setForm({ ...form, event_tr: e.target.value })}
                className={inputClass}
                placeholder="e.g. FIRST Türkiye Bölgesi"
              />
            </div>
            <div>
              <label className={labelClass}>Category (English)</label>
              <input
                type="text"
                value={form.category_en}
                onChange={(e) =>
                  setForm({ ...form, category_en: e.target.value })
                }
                className={inputClass}
                placeholder="e.g. Impact (optional)"
              />
            </div>
            <div>
              <label className={labelClass}>Category (Turkish)</label>
              <input
                type="text"
                value={form.category_tr}
                onChange={(e) =>
                  setForm({ ...form, category_tr: e.target.value })
                }
                className={inputClass}
                placeholder="e.g. Etki (optional)"
              />
            </div>
            <div>
              <label className={labelClass}>Year</label>
              <input
                type="number"
                required
                min={2000}
                max={2100}
                value={form.year}
                onChange={(e) =>
                  setForm({ ...form, year: Number(e.target.value) })
                }
                className={inputClass}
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
                id="award_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label
                htmlFor="award_active"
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
                {saving ? "Saving…" : editingId ? "Update" : "Add"}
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
        ) : awards.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No awards yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Title EN
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Title TR
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Event
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Year
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Category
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
                {awards.map((award) => (
                  <tr key={award.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium max-w-[180px] truncate">
                      {award.title_en}
                    </td>
                    <td className="px-4 py-3 text-gray-700 max-w-[180px] truncate">
                      {award.title_tr}
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-[160px] truncate">
                      {award.event_en}
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-medium">
                      {award.year}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {award.category_en ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleActive(award)}
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          award.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {award.is_active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => startEdit(award)}
                          className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(award.id)}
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
  );
}
