"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { Robot } from "@/types";

type SpecRow = { key: string; value: string };

const emptyForm = {
  year: new Date().getFullYear(),
  name: "",
  description_en: "",
  description_tr: "",
  images: "",
  is_active: true,
};

const emptySpec: SpecRow = { key: "", value: "" };

export default function RobotsAdminPage() {
  const [robots, setRobots] = useState<Robot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [specs, setSpecs] = useState<SpecRow[]>([{ ...emptySpec }]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const supabase = createClient();

  const fetchRobots = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("robots")
      .select("*")
      .order("year", { ascending: false });
    if (err) setError(err.message);
    else setRobots(data ?? []);
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    fetchRobots();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [fetchRobots]);

  const notify = (msg: string, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => {
      setError("");
      setSuccess("");
    }, 3000);
  };

  const parseImages = (raw: string): string[] =>
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const specsToRecord = (rows: SpecRow[]): Record<string, string> => {
    const rec: Record<string, string> = {};
    rows.forEach(({ key, value }) => {
      if (key.trim()) rec[key.trim()] = value.trim();
    });
    return rec;
  };

  const recordToSpecs = (rec: Record<string, string>): SpecRow[] => {
    const rows = Object.entries(rec).map(([key, value]) => ({ key, value }));
    return rows.length > 0 ? rows : [{ ...emptySpec }];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      year: Number(form.year),
      name: form.name,
      description_en: form.description_en || null,
      description_tr: form.description_tr || null,
      images: parseImages(form.images),
      specs: specsToRecord(specs),
      is_active: form.is_active,
    };

    if (editingId) {
      const { error: err } = await supabase
        .from("robots")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Robot updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase.from("robots").insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Robot added.");
        resetForm();
      }
    }

    setSaving(false);
    fetchRobots();
  };

  const handleToggleActive = async (r: Robot) => {
    const { error: err } = await supabase
      .from("robots")
      .update({ is_active: !r.is_active })
      .eq("id", r.id);
    if (err) notify(err.message, true);
    else fetchRobots();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this robot?")) return;
    const { error: err } = await supabase.from("robots").delete().eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchRobots();
    }
  };

  const startEdit = (r: Robot) => {
    setEditingId(r.id);
    setForm({
      year: r.year,
      name: r.name,
      description_en: r.description_en ?? "",
      description_tr: r.description_tr ?? "",
      images: Array.isArray(r.images) ? r.images.join(", ") : "",
      is_active: r.is_active,
    });
    setSpecs(recordToSpecs(r.specs ?? {}));
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setSpecs([{ ...emptySpec }]);
    setEditingId(null);
    setShowForm(false);
  };

  const updateSpec = (i: number, field: "key" | "value", val: string) => {
    const updated = [...specs];
    updated[i] = { ...updated[i], [field]: val };
    setSpecs(updated);
  };

  const addSpec = () => setSpecs([...specs, { ...emptySpec }]);
  const removeSpec = (i: number) =>
    setSpecs(specs.filter((_, idx) => idx !== i));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Robots</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage competition robots by year.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
        >
          + Add Robot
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
            {editingId ? "Edit Robot" : "New Robot"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
                </label>
                <input
                  type="number"
                  required
                  min={2000}
                  max={2100}
                  value={form.year}
                  onChange={(e) =>
                    setForm({ ...form, year: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Robot Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (EN)
              </label>
              <textarea
                rows={3}
                value={form.description_en}
                onChange={(e) =>
                  setForm({ ...form, description_en: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (TR)
              </label>
              <textarea
                rows={3}
                value={form.description_tr}
                onChange={(e) =>
                  setForm({ ...form, description_tr: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image URLs{" "}
                <span className="text-gray-400 font-normal">
                  (comma-separated)
                </span>
              </label>
              <textarea
                rows={2}
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y font-mono"
                placeholder="https://url1.jpg, https://url2.jpg"
              />
            </div>

            {/* Specs */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Specifications
                </label>
                <button
                  type="button"
                  onClick={addSpec}
                  className="text-xs text-blue-600 hover:underline"
                >
                  + Add Row
                </button>
              </div>
              <div className="space-y-2">
                {specs.map((row, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Key (e.g. Weight)"
                      value={row.key}
                      onChange={(e) => updateSpec(i, "key", e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. 54 lbs)"
                      value={row.value}
                      onChange={(e) => updateSpec(i, "value", e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {specs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSpec(i)}
                        className="px-2 py-2 text-red-400 hover:text-red-600 text-sm"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="rob_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label
                htmlFor="rob_active"
                className="text-sm font-medium text-gray-700"
              >
                Active
              </label>
            </div>

            <div className="flex gap-3">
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

      {/* Robot list */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          Loading…
        </div>
      ) : robots.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          No robots yet.
        </div>
      ) : (
        <div className="space-y-4">
          {robots.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-xl border border-gray-200 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 border border-blue-200 rounded px-2 py-0.5">
                      {r.year}
                    </span>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {r.name}
                    </h3>
                    <button
                      onClick={() => handleToggleActive(r)}
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        r.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {r.is_active ? "Active" : "Inactive"}
                    </button>
                  </div>
                  {r.description_en && (
                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                      {r.description_en}
                    </p>
                  )}
                  {Object.keys(r.specs ?? {}).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(r.specs)
                        .slice(0, 5)
                        .map(([k, v]) => (
                          <span
                            key={k}
                            className="text-xs bg-gray-100 text-gray-600 rounded px-2 py-0.5"
                          >
                            {k}: {v}
                          </span>
                        ))}
                      {Object.keys(r.specs).length > 5 && (
                        <span className="text-xs text-gray-400">
                          +{Object.keys(r.specs).length - 5} more
                        </span>
                      )}
                    </div>
                  )}
                  {Array.isArray(r.images) && r.images.length > 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                      {r.images.length} image{r.images.length !== 1 ? "s" : ""}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => startEdit(r)}
                    className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg border border-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
