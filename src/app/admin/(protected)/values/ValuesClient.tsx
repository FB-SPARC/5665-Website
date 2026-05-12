"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import { renderIcon } from "@/lib/resource-icons";
import IconPicker from "@/components/admin/IconPicker";
import { useConfirm } from "@/hooks/useConfirm";
import type { AboutValue } from "@/types";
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

const emptyForm = {
  label_en: "",
  label_tr: "",
  icon: "✅",
  display_order: 0,
  is_active: true,
};

export default function ValuesAdminPage() {
  const supabase = createClient();
  const { confirm, modal } = useConfirm();
  const [selectMode, setSelectMode] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const [values, setValues] = useState<AboutValue[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const allCheckRef = useRef<HTMLInputElement>(null);

  const fetchValues = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("about_values")
      .select("*")
      .order("display_order");
    if (err) setError(err.message);
    else setValues(data ?? []);
    setSelected(new Set());
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchValues();
  }, [fetchValues]);

  useEffect(() => {
    if (allCheckRef.current) {
      allCheckRef.current.indeterminate =
        selected.size > 0 && selected.size < values.length;
    }
  }, [selected, values.length]);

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
      selected.size === values.length
        ? new Set()
        : new Set(values.map((v) => v.id)),
    );

  const bulkSetActive = async (val: boolean) => {
    const ids = [...selected];
    const { error: err } = await supabase
      .from("about_values")
      .update({ is_active: val })
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(
        `${ids.length} value${ids.length !== 1 ? "s" : ""} ${val ? "activated" : "deactivated"}.`,
      );
      fetchValues();
    }
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    if (
      !(await confirm({
        title: "Delete values",
        message: `Permanently delete ${ids.length} selected value${ids.length !== 1 ? "s" : ""}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase
      .from("about_values")
      .delete()
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(`Deleted ${ids.length} value${ids.length !== 1 ? "s" : ""}.`);
      fetchValues();
    }
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      label_en: form.label_en,
      label_tr: form.label_tr,
      icon: form.icon,
      display_order: Number(form.display_order),
      is_active: form.is_active,
    };
    if (editingId) {
      const { error: err } = await supabase
        .from("about_values")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Value updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase
        .from("about_values")
        .insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Value added.");
        resetForm();
      }
    }
    setSaving(false);
    fetchValues();
  };

  const handleToggleActive = async (v: AboutValue) => {
    setValues((prev) =>
      prev.map((i) => (i.id === v.id ? { ...i, is_active: !v.is_active } : i)),
    );
    const { error: err } = await supabase
      .from("about_values")
      .update({ is_active: !v.is_active })
      .eq("id", v.id);
    if (err) {
      setValues((prev) =>
        prev.map((i) => (i.id === v.id ? { ...i, is_active: v.is_active } : i)),
      );
      notify(err.message, true);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: "Delete value",
        message: "Permanently delete this value? This cannot be undone.",
      }))
    )
      return;
    const { error: err } = await supabase
      .from("about_values")
      .delete()
      .eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchValues();
    }
  };

  const startEdit = (v: AboutValue) => {
    setEditingId(v.id);
    setForm({
      label_en: v.label_en,
      label_tr: v.label_tr,
      icon: v.icon,
      display_order: v.display_order,
      is_active: v.is_active,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = values.findIndex((v) => v.id === active.id);
    const newIdx = values.findIndex((v) => v.id === over.id);
    const reordered = arrayMove(values, oldIdx, newIdx);
    setValues(reordered);
    await saveOrder(supabase, "about_values", reordered);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Our Values</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Cards shown in the Values section of the About page.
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
              setForm((f) => ({ ...f, display_order: values.length }));
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            + Add Value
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
            {editingId ? "Edit Value" : "New Value"}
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
                  placeholder="e.g. Teamwork"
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
                  placeholder="e.g. Takım Ruhu"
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Icon
              </label>
              <IconPicker
                value={form.icon}
                onChange={(v) => setForm({ ...form, icon: v })}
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
      ) : values.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          No values yet.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <SortableContext
              items={values.map((v) => v.id)}
              strategy={verticalListSortingStrategy}
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="w-8" />
                    {selectMode && (
                      <th className="px-4 py-3 w-10">
                        <input
                          ref={allCheckRef}
                          type="checkbox"
                          checked={
                            selected.size === values.length && values.length > 0
                          }
                          onChange={toggleAll}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                      </th>
                    )}
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide w-10">
                      Icon
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Label EN
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Label TR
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
                  {values.map((v) => (
                    <SortableRow
                      key={v.id}
                      id={v.id}
                      className={selected.has(v.id) ? "bg-blue-50" : ""}
                    >
                      {selectMode && (
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected.has(v.id)}
                            onChange={() => toggleSelect(v.id)}
                            className="w-4 h-4 text-blue-600 rounded"
                          />
                        </td>
                      )}
                      <td className="px-4 py-3 text-gray-600 text-xl">
                        {renderIcon(v.icon)}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {v.label_en}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{v.label_tr}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleActive(v)}
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${v.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                        >
                          {v.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => startEdit(v)}
                            className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(v.id)}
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
      )}
      {modal}
    </div>
  );
}
