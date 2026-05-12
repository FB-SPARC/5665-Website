"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import { renderIcon } from "@/lib/resource-icons";
import IconPicker from "@/components/admin/IconPicker";
import { safeExternalHref } from "@/lib/safe-href";
import { useConfirm } from "@/hooks/useConfirm";
import type { Resource } from "@/types";
import { saveOrder } from "@/lib/admin-reorder";
import SortableRow from "@/components/admin/SortableRow";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

type Category = Resource["category"];
const CATEGORIES: Category[] = ["technical", "media", "external"];
const CATEGORY_LABELS: Record<Category, string> = {
  technical: "Technical",
  media: "Media & Brand",
  external: "External Links",
};

const emptyForm = {
  label_en: "",
  label_tr: "",
  desc_en: "",
  desc_tr: "",
  href: "",
  category: "technical" as Category,
  icon: "🔗",
  display_order: 0,
  is_active: true,
};

export default function ResourcesAdminPage() {
  const supabase = createClient();
  const { confirm, modal } = useConfirm();
  const [selectMode, setSelectMode] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = async (catItems: Resource[], event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = catItems.findIndex((r) => r.id === active.id);
    const newIdx = catItems.findIndex((r) => r.id === over.id);
    const reordered = arrayMove(catItems, oldIdx, newIdx);
    const cat = catItems[0].category;
    setResources((prev) => [
      ...prev.filter((r) => r.category !== cat),
      ...reordered,
    ]);
    await saveOrder(supabase, "resources", reordered);
  };

  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // selection spans all groups
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const allCheckRef = useRef<HTMLInputElement>(null);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("resources")
      .select("*")
      .order("category")
      .order("display_order");
    if (err) setError(err.message);
    else setResources(data ?? []);
    setSelected(new Set());
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  useEffect(() => {
    if (allCheckRef.current) {
      allCheckRef.current.indeterminate =
        selected.size > 0 && selected.size < resources.length;
    }
  }, [selected, resources.length]);

  const notify = (msg: string, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => {
      setError("");
      setSuccess("");
    }, 3000);
  };

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const toggleAll = () =>
    setSelected(
      selected.size === resources.length
        ? new Set()
        : new Set(resources.map((r) => r.id)),
    );

  const bulkSetActive = async (val: boolean) => {
    const ids = [...selected];
    const { error: err } = await supabase
      .from("resources")
      .update({ is_active: val })
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(
        `${ids.length} resource${ids.length !== 1 ? "s" : ""} ${val ? "activated" : "deactivated"}.`,
      );
      fetchResources();
    }
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    if (
      !(await confirm({
        title: "Delete resources",
        message: `Permanently delete ${ids.length} selected resource${ids.length !== 1 ? "s" : ""}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase
      .from("resources")
      .delete()
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(`Deleted ${ids.length} resource${ids.length !== 1 ? "s" : ""}.`);
      fetchResources();
    }
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      label_en: form.label_en,
      label_tr: form.label_tr,
      desc_en: form.desc_en || null,
      desc_tr: form.desc_tr || null,
      href: form.href || null,
      category: form.category,
      icon: form.icon,
      display_order: Number(form.display_order),
      is_active: form.is_active,
    };
    if (editingId) {
      const { error: err } = await supabase
        .from("resources")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Resource updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase.from("resources").insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Resource added.");
        resetForm();
      }
    }
    setSaving(false);
    fetchResources();
  };

  const handleToggleActive = async (r: Resource) => {
    setResources((prev) =>
      prev.map((i) => (i.id === r.id ? { ...i, is_active: !r.is_active } : i)),
    );
    const { error: err } = await supabase
      .from("resources")
      .update({ is_active: !r.is_active })
      .eq("id", r.id);
    if (err) {
      setResources((prev) =>
        prev.map((i) => (i.id === r.id ? { ...i, is_active: r.is_active } : i)),
      );
      notify(err.message, true);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: "Delete resource",
        message: "Permanently delete this resource? This cannot be undone.",
      }))
    )
      return;
    const { error: err } = await supabase
      .from("resources")
      .delete()
      .eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchResources();
    }
  };

  const startEdit = (r: Resource) => {
    setEditingId(r.id);
    setForm({
      label_en: r.label_en,
      label_tr: r.label_tr,
      desc_en: r.desc_en ?? "",
      desc_tr: r.desc_tr ?? "",
      href: r.href ?? "",
      category: r.category,
      icon: r.icon,
      display_order: r.display_order,
      is_active: r.is_active,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const grouped = CATEGORIES.map((cat) => ({
    cat,
    items: resources.filter((r) => r.category === cat),
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resources</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage the cards shown on the Resources page.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (selectMode) setSelected(new Set());
              setSelectMode((s) => !s);
            }}
            className={`px-3 py-2 text-sm font-medium rounded-lg border ${selectMode ? "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200" : "text-gray-600 border-gray-200 hover:bg-gray-50"}`}
          >
            {selectMode ? "Done" : "Select"}
          </button>
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            + Add Resource
          </button>
        </div>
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

      {selected.size > 0 && (
        <div className="flex items-center gap-3 mb-4 px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-lg">
          <span className="text-sm font-medium text-blue-700">
            {selected.size} selected
          </span>
          <div className="h-4 w-px bg-blue-200" />
          <button
            onClick={() => bulkSetActive(true)}
            className="text-xs font-medium text-green-700 hover:text-green-900"
          >
            Activate
          </button>
          <button
            onClick={() => bulkSetActive(false)}
            className="text-xs font-medium text-gray-600 hover:text-gray-900"
          >
            Deactivate
          </button>
          <button
            onClick={bulkDelete}
            className="text-xs font-medium text-red-600 hover:text-red-800"
          >
            Delete
          </button>
          <button
            onClick={() => {
              setSelectMode(false);
              setSelected(new Set());
            }}
            className="text-xs text-gray-400 hover:text-gray-600 ml-auto"
          >
            Clear
          </button>
        </div>
      )}

      {/* Select all across groups */}
      {selectMode && !loading && resources.length > 0 && (
        <div className="flex items-center gap-2 mb-3 px-1">
          <input
            ref={allCheckRef}
            type="checkbox"
            checked={selected.size === resources.length && resources.length > 0}
            onChange={toggleAll}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <span className="text-xs text-gray-500">
            Select all ({resources.length})
          </span>
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            {editingId ? "Edit Resource" : "New Resource"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Label (EN)
                </label>
                <input
                  type="text"
                  required
                  value={form.label_en}
                  onChange={(e) =>
                    setForm({ ...form, label_en: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Label (TR)
                </label>
                <input
                  type="text"
                  required
                  value={form.label_tr}
                  onChange={(e) =>
                    setForm({ ...form, label_tr: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as Category })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Icon
                </label>
                <IconPicker
                  value={form.icon}
                  onChange={(v) => setForm({ ...form, icon: v })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL{" "}
                  <span className="text-gray-400 font-normal">
                    (leave blank for "Coming Soon")
                  </span>
                </label>
                <input
                  type="url"
                  value={form.href}
                  onChange={(e) => setForm({ ...form, href: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={form.display_order}
                  onChange={(e) =>
                    setForm({ ...form, display_order: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Active
                  </span>
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (EN)
              </label>
              <textarea
                rows={2}
                value={form.desc_en}
                onChange={(e) => setForm({ ...form, desc_en: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (TR)
              </label>
              <textarea
                rows={2}
                value={form.desc_tr}
                onChange={(e) => setForm({ ...form, desc_tr: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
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

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          Loading…
        </div>
      ) : resources.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          No resources yet.
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ cat, items }) =>
            items.length === 0 ? null : (
              <div
                key={cat}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              >
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    {CATEGORY_LABELS[cat]}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                <DndContext
                  sensors={sensors}
                  onDragEnd={(e) => handleDragEnd(items, e)}
                >
                  <SortableContext
                    items={items.map((r) => r.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="w-8" />
                          {selectMode && (
                            <th className="text-left px-4 py-2 w-10" />
                          )}
                          <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium w-10">
                            Icon
                          </th>
                          <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">
                            Label
                          </th>
                          <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium hidden sm:table-cell">
                            URL
                          </th>
                          <th className="text-center px-4 py-2 text-xs text-gray-500 font-medium w-20">
                            Active
                          </th>
                          <th className="text-right px-4 py-2 text-xs text-gray-500 font-medium">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {items.map((r) => (
                          <SortableRow
                            key={r.id}
                            id={r.id}
                            className={selected.has(r.id) ? "bg-blue-50" : ""}
                          >
                            {selectMode && (
                              <td className="px-4 py-3">
                                <input
                                  type="checkbox"
                                  checked={selected.has(r.id)}
                                  onChange={() => toggleSelect(r.id)}
                                  className="w-4 h-4 text-blue-600 rounded"
                                />
                              </td>
                            )}
                            <td className="px-4 py-3 text-xl text-gray-600">
                              {renderIcon(r.icon)}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-gray-900">
                                {r.label_en}
                              </p>
                              <p className="text-xs text-gray-400">
                                {r.label_tr}
                              </p>
                            </td>
                            <td className="px-4 py-3 hidden sm:table-cell">
                              {safeExternalHref(r.href) ? (
                                <a
                                  href={safeExternalHref(r.href)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline text-xs truncate max-w-[200px] block"
                                >
                                  {r.href}
                                </a>
                              ) : r.href ? (
                                <span
                                  className="text-xs text-red-500 italic truncate max-w-[200px] block"
                                  title="Unsafe URL scheme — not rendered as link"
                                >
                                  {r.href}
                                </span>
                              ) : (
                                <span className="text-xs text-gray-400 italic">
                                  Coming soon
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => handleToggleActive(r)}
                                className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${r.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                              >
                                {r.is_active ? "Active" : "Inactive"}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex justify-end gap-2">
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
                            </td>
                          </SortableRow>
                        ))}
                      </tbody>
                    </table>
                  </SortableContext>
                </DndContext>
                </div>
              </div>
            ),
          )}
        </div>
      )}
      {modal}
    </div>
  );
}
