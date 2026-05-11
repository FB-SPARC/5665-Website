"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { Countdown } from "@/types";

const emptyForm = {
  title_en: "",
  title_tr: "",
  target_date: "",
  is_active: false,
};

export default function CountdownAdminPage() {
  const [countdowns, setCountdowns] = useState<Countdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const supabase = createClient();

  const fetchCountdowns = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("countdown")
      .select("*")
      .order("created_at", { ascending: false });
    if (err) setError(err.message);
    else setCountdowns(data ?? []);
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    fetchCountdowns();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [fetchCountdowns]);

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
      target_date: form.target_date,
      is_active: form.is_active,
    };

    if (editingId) {
      // If setting active, first deactivate all
      if (form.is_active) {
        await supabase
          .from("countdown")
          .update({ is_active: false })
          .neq("id", editingId);
      }
      const { error: err } = await supabase
        .from("countdown")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Countdown updated.");
        resetForm();
      }
    } else {
      if (form.is_active) {
        await supabase
          .from("countdown")
          .update({ is_active: false })
          .neq("id", "none");
      }
      const { error: err } = await supabase.from("countdown").insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Countdown added.");
        resetForm();
      }
    }

    setSaving(false);
    fetchCountdowns();
  };

  const handleToggleActive = async (cd: Countdown) => {
    if (!cd.is_active) {
      // Activate this one — deactivate all others first
      await supabase
        .from("countdown")
        .update({ is_active: false })
        .neq("id", cd.id);
    }
    const { error: err } = await supabase
      .from("countdown")
      .update({ is_active: !cd.is_active })
      .eq("id", cd.id);
    if (err) notify(err.message, true);
    else fetchCountdowns();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this countdown?")) return;
    const { error: err } = await supabase
      .from("countdown")
      .delete()
      .eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchCountdowns();
    }
  };

  const startEdit = (cd: Countdown) => {
    setEditingId(cd.id);
    setForm({
      title_en: cd.title_en,
      title_tr: cd.title_tr,
      target_date: cd.target_date.slice(0, 16),
      is_active: cd.is_active,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Countdown</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage countdown timers shown on the site.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
        >
          + Add Countdown
        </button>
      </div>

      {/* Feedback */}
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
            {editingId ? "Edit Countdown" : "New Countdown"}
          </h2>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title (EN)
              </label>
              <input
                type="text"
                required
                value={form.title_en}
                onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title (TR)
              </label>
              <input
                type="text"
                required
                value={form.title_tr}
                onChange={(e) => setForm({ ...form, title_tr: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={form.target_date}
                onChange={(e) =>
                  setForm({ ...form, target_date: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-3 mt-6">
              <input
                type="checkbox"
                id="is_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label
                htmlFor="is_active"
                className="text-sm font-medium text-gray-700"
              >
                Set as Active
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
        ) : countdowns.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No countdowns yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Title (EN)
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Title (TR)
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Target Date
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
              {countdowns.map((cd) => (
                <tr key={cd.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-900 font-medium">
                    {cd.title_en}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{cd.title_tr}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(cd.target_date).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleToggleActive(cd)}
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        cd.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {cd.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => startEdit(cd)}
                        className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(cd.id)}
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
        )}
      </div>
    </div>
  );
}
