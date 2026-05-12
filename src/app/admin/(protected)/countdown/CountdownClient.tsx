"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useConfirm } from "@/hooks/useConfirm";
import type { Countdown } from "@/types";

const emptyForm = {
  title_en: "",
  title_tr: "",
  target_date: "",
};

export default function CountdownAdminPage() {
  const { confirm, modal } = useConfirm();
  const [existing, setExisting] = useState<Countdown | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);

  const supabase = createClient();

  // Load the single countdown (if any)
  useEffect(() => {
    supabase
      .from("countdown")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else if (data) {
          setExisting(data);
          setForm({
            title_en: data.title_en,
            title_tr: data.title_tr,
            target_date: data.target_date.slice(0, 16),
          });
        }
        setLoading(false);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
      is_active: true,
    };

    if (existing) {
      // Update the one record that exists
      const { error: err } = await supabase
        .from("countdown")
        .update(payload)
        .eq("id", existing.id);
      if (err) notify(err.message, true);
      else {
        setExisting({ ...existing, ...payload });
        notify("Countdown updated.");
      }
    } else {
      const { data, error: err } = await supabase
        .from("countdown")
        .insert(payload)
        .select()
        .single();
      if (err) notify(err.message, true);
      else {
        setExisting(data);
        notify("Countdown set.");
      }
    }

    setSaving(false);
  };

  const handleDelete = async () => {
    if (!await confirm({ title: "Remove countdown", message: "This will remove the countdown. It will no longer show on the site." })) return;
    setDeleting(true);
    const { error: err } = await supabase
      .from("countdown")
      .delete()
      .eq("id", existing!.id);
    if (err) notify(err.message, true);
    else {
      setExisting(null);
      setForm(emptyForm);
      notify("Countdown removed.");
    }
    setDeleting(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Countdown</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {existing
            ? "One countdown is active. Edit it below or remove it entirely."
            : "No countdown is set. Fill in the form to show one on the home page."}
        </p>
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

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                placeholder="e.g. Regional Competition"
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
                placeholder="e.g. Bölgesel Yarışma"
              />
            </div>
            <div className="sm:col-span-2">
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
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-lg"
            >
              {saving
                ? "Saving…"
                : existing
                  ? "Update Countdown"
                  : "Set Countdown"}
            </button>

            {existing && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 border border-red-200 rounded-lg disabled:opacity-50"
              >
                {deleting ? "Removing…" : "Remove Countdown"}
              </button>
            )}
          </div>
        </form>
      </div>

      {existing && (
        <p className="mt-3 text-xs text-gray-400 text-center">
          Countdown is live on the home page · targeting{" "}
          <span className="font-medium text-gray-600">
            {new Date(existing.target_date).toLocaleString()}
          </span>
        </p>
      )}
      {modal}
    </div>
  );
}
