"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import MarkdownEditor from "@/components/admin/MarkdownEditor";
import { useConfirm } from "@/hooks/useConfirm";
import type { Robot } from "@/types";

import type { RobotSpec } from "@/types";

type SpecRow = RobotSpec;

const toSlug = (year: number, name: string) =>
  `${year}-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

const emptyForm = {
  year: new Date().getFullYear(),
  name: "",
  slug: "",
  description_en: "",
  description_tr: "",
  images: "",
  is_active: true,
};

const emptySpec: SpecRow = {
  key_en: "",
  key_tr: "",
  value_en: "",
  value_tr: "",
};

export default function RobotsAdminPage() {
  const { confirm, modal } = useConfirm();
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
    fetchRobots();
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

  const specsToRecord = (rows: SpecRow[]): SpecRow[] =>
    rows.filter((r) => r.key_en.trim());

  const recordToSpecs = (arr: SpecRow[]): SpecRow[] =>
    Array.isArray(arr) && arr.length > 0 ? arr : [{ ...emptySpec }];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      year: Number(form.year),
      name: form.name,
      slug: form.slug || toSlug(Number(form.year), form.name),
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
    setRobots((prev) =>
      prev.map((i) => (i.id === r.id ? { ...i, is_active: !r.is_active } : i)),
    );
    const { error: err } = await supabase
      .from("robots")
      .update({ is_active: !r.is_active })
      .eq("id", r.id);
    if (err) {
      setRobots((prev) =>
        prev.map((i) => (i.id === r.id ? { ...i, is_active: r.is_active } : i)),
      );
      notify(err.message, true);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: "Delete robot",
        message: "Permanently delete this robot? This cannot be undone.",
      }))
    )
      return;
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
      slug: r.slug,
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

  const updateSpec = (i: number, field: keyof SpecRow, val: string) => {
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
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Slug{" "}
                  <span className="text-gray-400 font-normal">
                    (URL identifier — must be unique)
                  </span>
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        slug: e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, "-"),
                      })
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. 2024-crescendo"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        slug: toSlug(Number(form.year), form.name),
                      })
                    }
                    className="px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg shrink-0"
                  >
                    Auto-generate
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  URL: /robots/
                  <span className="font-mono">
                    {form.slug || toSlug(Number(form.year), form.name)}
                  </span>
                </p>
              </div>
            </div>
            <div>
              <MarkdownEditor
                label="Description (EN)"
                value={form.description_en}
                onChange={(val) => setForm({ ...form, description_en: val })}
              />
            </div>
            <div>
              <MarkdownEditor
                label="Description (TR)"
                value={form.description_tr}
                onChange={(val) => setForm({ ...form, description_tr: val })}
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
              <div className="space-y-3">
                {specs.map((row, i) => (
                  <div
                    key={i}
                    className="border border-gray-200 rounded-lg p-3 space-y-2"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Label (EN) e.g. Weight"
                        value={row.key_en}
                        onChange={(e) =>
                          updateSpec(i, "key_en", e.target.value)
                        }
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Label (TR) e.g. Ağırlık"
                        value={row.key_tr}
                        onChange={(e) =>
                          updateSpec(i, "key_tr", e.target.value)
                        }
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Value (EN) e.g. 54 lbs"
                        value={row.value_en}
                        onChange={(e) =>
                          updateSpec(i, "value_en", e.target.value)
                        }
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Value (TR) e.g. 54 lbs"
                        value={row.value_tr}
                        onChange={(e) =>
                          updateSpec(i, "value_tr", e.target.value)
                        }
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    {specs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSpec(i)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Remove row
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
                    <span className="text-xs font-mono text-gray-400">
                      /robots/{r.slug}
                    </span>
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
                  {Array.isArray(r.specs) && r.specs.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {r.specs.slice(0, 5).map((s, si) => (
                        <span
                          key={si}
                          className="text-xs bg-gray-100 text-gray-600 rounded px-2 py-0.5"
                        >
                          {s.key_en}: {s.value_en}
                        </span>
                      ))}
                      {r.specs.length > 5 && (
                        <span className="text-xs text-gray-400">
                          +{r.specs.length - 5} more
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
      {modal}
    </div>
  );
}
