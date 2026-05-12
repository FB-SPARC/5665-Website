"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import { renderIcon } from "@/lib/resource-icons";
import IconPicker from "@/components/admin/IconPicker";
import { safeExternalHref } from "@/lib/safe-href";
import { useConfirm } from "@/hooks/useConfirm";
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
import type { Program } from "@/types";

const emptyForm = {
  name_en: "",
  name_tr: "",
  description_en: "",
  description_tr: "",
  href: "",
  icon: "🚀",
  display_order: 0,
  is_active: true,
};
type FormState = typeof emptyForm;

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const labelClass = "block text-sm font-medium text-gray-700 mb-1";

export default function ProgramsAdminPage() {
  const supabase = createClient();
  const { confirm, modal } = useConfirm();
  const [selectMode, setSelectMode] = useState(false);

  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const allCheckRef = useRef<HTMLInputElement>(null);

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("programs")
      .select("*")
      .order("display_order", { ascending: true });
    if (err) setError(err.message);
    else setPrograms(data ?? []);
    setSelected(new Set());
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  useEffect(() => {
    if (allCheckRef.current) {
      allCheckRef.current.indeterminate =
        selected.size > 0 && selected.size < programs.length;
    }
  }, [selected, programs.length]);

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
      selected.size === programs.length
        ? new Set()
        : new Set(programs.map((p) => p.id)),
    );

  const bulkSetActive = async (val: boolean) => {
    const ids = [...selected];
    const { error: err } = await supabase
      .from("programs")
      .update({ is_active: val })
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(
        `${ids.length} program${ids.length !== 1 ? "s" : ""} ${val ? "activated" : "deactivated"}.`,
      );
      fetchPrograms();
    }
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    if (
      !(await confirm({
        title: "Delete programs",
        message: `Permanently delete ${ids.length} selected program${ids.length !== 1 ? "s" : ""}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase
      .from("programs")
      .delete()
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(`Deleted ${ids.length} program${ids.length !== 1 ? "s" : ""}.`);
      fetchPrograms();
    }
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      name_en: form.name_en,
      name_tr: form.name_tr,
      description_en: form.description_en || null,
      description_tr: form.description_tr || null,
      href: form.href || null,
      icon: form.icon,
      display_order: Number(form.display_order),
      is_active: form.is_active,
    };
    if (editingId) {
      const { error: err } = await supabase
        .from("programs")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Program updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase.from("programs").insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Program added.");
        resetForm();
      }
    }
    setSaving(false);
    fetchPrograms();
  };

  const handleToggleActive = async (p: Program) => {
    setPrograms((prev) =>
      prev.map((i) => (i.id === p.id ? { ...i, is_active: !p.is_active } : i)),
    );
    const { error: err } = await supabase
      .from("programs")
      .update({ is_active: !p.is_active })
      .eq("id", p.id);
    if (err) {
      setPrograms((prev) =>
        prev.map((i) => (i.id === p.id ? { ...i, is_active: p.is_active } : i)),
      );
      notify(err.message, true);
    }
  };

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = programs.findIndex((i) => i.id === String(active.id));
    const newIdx = programs.findIndex((i) => i.id === String(over.id));
    const reordered = arrayMove(programs, oldIdx, newIdx);
    setPrograms(reordered);
    await saveOrder(supabase, "programs", reordered);
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: "Delete program",
        message: "Permanently delete this program? This cannot be undone.",
      }))
    )
      return;
    const { error: err } = await supabase
      .from("programs")
      .delete()
      .eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchPrograms();
    }
  };

  const startEdit = (p: Program) => {
    setEditingId(p.id);
    setForm({
      name_en: p.name_en,
      name_tr: p.name_tr,
      description_en: p.description_en ?? "",
      description_tr: p.description_tr ?? "",
      href: p.href ?? "",
      icon: p.icon,
      display_order: p.display_order,
      is_active: p.is_active,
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
          <h1 className="text-2xl font-bold text-gray-900">Programs</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage community and outreach programs.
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
              setForm((f) => ({ ...f, display_order: programs.length }));
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            + Add Program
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

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            {editingId ? "Edit Program" : "New Program"}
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
                placeholder="Brief description (optional)"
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
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>
                URL{" "}
                <span className="text-gray-400 font-normal">
                  (leave blank for "Coming Soon")
                </span>
              </label>
              <input
                type="url"
                value={form.href}
                onChange={(e) => setForm({ ...form, href: e.target.value })}
                className={inputClass}
                placeholder="https://"
              />
            </div>
            <div>
              <label className={labelClass}>Icon</label>
              <IconPicker
                value={form.icon}
                onChange={(v) => setForm({ ...form, icon: v })}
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

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500 text-sm">Loading…</div>
        ) : programs.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No programs yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="w-8 px-2 py-3" />
                    {selectMode && (
                      <th className="px-4 py-3 w-10">
                        <input
                          ref={allCheckRef}
                          type="checkbox"
                          checked={
                            selected.size === programs.length &&
                            programs.length > 0
                          }
                          onChange={toggleAll}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                      </th>
                    )}
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Icon
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Name EN
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Name TR
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide hidden sm:table-cell">
                      Description
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide hidden md:table-cell">
                      URL
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Active
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <SortableContext
                  items={programs.map((i) => i.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <tbody className="divide-y divide-gray-100">
                    {programs.map((p) => (
                      <SortableRow
                        key={p.id}
                        id={p.id}
                        className={`hover:bg-gray-50 ${selected.has(p.id) ? "bg-blue-50" : ""}`}
                      >
                        {selectMode && (
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selected.has(p.id)}
                              onChange={() => toggleSelect(p.id)}
                              className="w-4 h-4 text-blue-600 rounded"
                            />
                          </td>
                        )}
                        <td className="px-4 py-3 text-gray-600 text-xl">
                          {renderIcon(p.icon)}
                        </td>
                        <td className="px-4 py-3 text-gray-900 font-medium max-w-[160px] truncate">
                          {p.name_en}
                        </td>
                        <td className="px-4 py-3 text-gray-700 max-w-[160px] truncate">
                          {p.name_tr}
                        </td>
                        <td className="px-4 py-3 text-gray-500 max-w-[240px] truncate hidden sm:table-cell">
                          {p.description_en ?? "—"}
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          {safeExternalHref(p.href) ? (
                            <a
                              href={safeExternalHref(p.href)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline text-xs truncate max-w-[180px] block"
                            >
                              {p.href}
                            </a>
                          ) : p.href ? (
                            <span
                              className="text-xs text-red-500 italic truncate max-w-[180px] block"
                              title="Unsafe URL scheme — not rendered as link"
                            >
                              {p.href}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400 italic">
                              Coming soon
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleToggleActive(p)}
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${p.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                          >
                            {p.is_active ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => startEdit(p)}
                              className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(p.id)}
                              className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </SortableRow>
                    ))}
                  </tbody>
                </SortableContext>
              </table>
            </DndContext>
          </div>
        )}
      </div>
      {modal}
    </div>
  );
}
