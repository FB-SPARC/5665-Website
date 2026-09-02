"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import PdfUpload from "@/components/admin/PdfUpload";
import { useConfirm } from "@/hooks/useConfirm";
import type { Weekly } from "@/types";
import { PUBLICATIONS, type PublicationKind } from "@/lib/publications";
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

const TBL = "weeklies";

const today = new Date().toISOString().split("T")[0];

const emptyForm = {
  title_en: "",
  title_tr: "",
  week_date: today,
  pdf_url: "",
  display_order: 0,
  is_active: true,
};

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const labelClass = "block text-sm font-medium text-gray-700 mb-1";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export default function PublicationsClient({ kind }: { kind: PublicationKind }) {
  const cfg = PUBLICATIONS[kind].admin;
  const supabase = createClient();
  const { confirm, modal } = useConfirm();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const [rows, setRows] = useState<Weekly[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const allCheckRef = useRef<HTMLInputElement>(null);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from(TBL)
      .select("*")
      .eq("kind", kind)
      .order("display_order", { ascending: true })
      .order("week_date", { ascending: false });
    if (err) setError(err.message);
    else setRows(data ?? []);
    setSelected(new Set());
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  useEffect(() => {
    if (allCheckRef.current) {
      allCheckRef.current.indeterminate =
        selected.size > 0 && selected.size < rows.length;
    }
  }, [selected, rows.length]);

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const toggleAll = () =>
    setSelected(
      selected.size === rows.length
        ? new Set()
        : new Set(rows.map((w) => w.id)),
    );

  const bulkSetActive = async (val: boolean) => {
    const ids = [...selected];
    const { error: err } = await supabase
      .from(TBL)
      .update({ is_active: val })
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(
        `${ids.length} ${cfg.noun}${ids.length !== 1 ? "s" : ""} ${val ? "activated" : "deactivated"}.`,
      );
      fetchRows();
    }
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    if (
      !(await confirm({
        title: `Delete ${cfg.plural.toLowerCase()}`,
        message: `Permanently delete ${ids.length} selected ${cfg.noun}${ids.length !== 1 ? "s" : ""}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase
      .from(TBL)
      .delete()
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(`Deleted ${ids.length} ${cfg.noun}${ids.length !== 1 ? "s" : ""}.`);
      fetchRows();
    }
  };

  const notify = (msg: string, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => {
      setError("");
      setSuccess("");
    }, 3000);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = rows.findIndex((w) => w.id === active.id);
    const newIdx = rows.findIndex((w) => w.id === over.id);
    const reordered = arrayMove(rows, oldIdx, newIdx);
    setRows(reordered);
    await saveOrder(supabase, TBL, reordered);
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      kind,
      title_en: form.title_en,
      title_tr: form.title_tr,
      week_date: form.week_date,
      pdf_url: form.pdf_url || null,
      display_order: Number(form.display_order),
      is_active: form.is_active,
    };
    if (editingId) {
      const { error: err } = await supabase
        .from(TBL)
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify(`${cfg.singular} updated.`);
        resetForm();
      }
    } else {
      const { error: err } = await supabase.from(TBL).insert(payload);
      if (err) notify(err.message, true);
      else {
        notify(`${cfg.singular} added.`);
        resetForm();
      }
    }
    setSaving(false);
    fetchRows();
  };

  const handleToggleActive = async (w: Weekly) => {
    setRows((prev) =>
      prev.map((i) => (i.id === w.id ? { ...i, is_active: !w.is_active } : i)),
    );
    const { error: err } = await supabase
      .from(TBL)
      .update({ is_active: !w.is_active })
      .eq("id", w.id);
    if (err) {
      setRows((prev) =>
        prev.map((i) => (i.id === w.id ? { ...i, is_active: w.is_active } : i)),
      );
      notify(err.message, true);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: `Delete ${cfg.singular.toLowerCase()}`,
        message: `Permanently delete this ${cfg.noun}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase
      .from(TBL)
      .delete()
      .eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchRows();
    }
  };

  const startEdit = (w: Weekly) => {
    setEditingId(w.id);
    setForm({
      title_en: w.title_en,
      title_tr: w.title_tr,
      week_date: w.week_date,
      pdf_url: w.pdf_url ?? "",
      display_order: w.display_order,
      is_active: w.is_active,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm({ ...emptyForm, display_order: rows.length });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{cfg.plural}</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {cfg.plural} shown on the public {PUBLICATIONS[kind].en.title} page.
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
              setForm((f) => ({ ...f, display_order: rows.length }));
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            + Add {cfg.singular}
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
            {editingId ? `Edit ${cfg.singular}` : `New ${cfg.singular}`}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Title (EN)</label>
                <input
                  type="text"
                  required
                  value={form.title_en}
                  onChange={(e) =>
                    setForm({ ...form, title_en: e.target.value })
                  }
                  className={inputClass}
                  placeholder={`e.g. ${cfg.singular} 1`}
                />
              </div>
              <div>
                <label className={labelClass}>Title (TR)</label>
                <input
                  type="text"
                  required
                  value={form.title_tr}
                  onChange={(e) =>
                    setForm({ ...form, title_tr: e.target.value })
                  }
                  className={inputClass}
                  placeholder={`e.g. ${cfg.singular} 1`}
                />
              </div>
              <div>
                <label className={labelClass}>Date</label>
                <input
                  type="date"
                  required
                  value={form.week_date}
                  onChange={(e) =>
                    setForm({ ...form, week_date: e.target.value })
                  }
                  className={inputClass}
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
              <label className={labelClass}>PDF</label>
              <PdfUpload
                value={form.pdf_url}
                onChange={(url) => setForm({ ...form, pdf_url: url })}
                folder={PUBLICATIONS[kind].folder}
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
      ) : rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          No {cfg.plural.toLowerCase()} yet.
        </div>
      ) : (
        <>
          {selectMode && rows.length > 0 && (
            <div className="flex items-center gap-2 mb-3 px-1">
              <input
                ref={allCheckRef}
                type="checkbox"
                checked={selected.size === rows.length && rows.length > 0}
                onChange={toggleAll}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-xs text-gray-500">
                Select all ({rows.length})
              </span>
            </div>
          )}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <SortableContext
              items={rows.map((w) => w.id)}
              strategy={verticalListSortingStrategy}
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="w-8" />
                    {selectMode && <th className="px-4 py-3 w-10" />}
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Title
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide w-32">
                      Date
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide hidden sm:table-cell">
                      PDF
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide w-24">
                      Active
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((w) => (
                    <SortableRow key={w.id} id={w.id} className={selected.has(w.id) ? "bg-blue-50" : ""}>
                      {selectMode && (
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected.has(w.id)}
                            onChange={() => toggleSelect(w.id)}
                            className="w-4 h-4 text-blue-600 rounded"
                          />
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 truncate max-w-[180px]">
                          {w.title_en}
                        </p>
                        <p className="text-xs text-gray-400 truncate max-w-[180px]">
                          {w.title_tr}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 tabular-nums">
                        {formatDate(w.week_date)}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        {w.pdf_url ? (
                          <a
                            href={w.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:underline"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                            </svg>
                            PDF
                          </a>
                        ) : (
                          <span className="text-xs text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleActive(w)}
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${w.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                        >
                          {w.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => startEdit(w)}
                            className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(w.id)}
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
        </>
      )}
      {modal}
    </div>
  );
}
