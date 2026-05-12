"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase-browser";
import { useConfirm } from "@/hooks/useConfirm";
import type { Sponsor } from "@/types";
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
import ImageUpload from "@/components/admin/ImageUpload";

type Tier = "featured" | "title" | "gold" | "silver" | "bronze";
const TIERS: Tier[] = ["featured", "title", "gold", "silver", "bronze"];

const emptyForm = {
  name: "",
  logo_url: "",
  website_url: "",
  tier: "gold" as Tier,
  display_order: 0,
  is_active: true,
};

const tierBadge = (tier: Tier) => {
  const map: Record<Tier, string> = {
    featured: "bg-blue-100 text-blue-700",
    title: "bg-purple-100 text-purple-700",
    gold: "bg-yellow-100 text-yellow-700",
    silver: "bg-gray-100 text-gray-700",
    bronze: "bg-orange-100 text-orange-700",
  };
  return map[tier] ?? "bg-gray-100 text-gray-700";
};

export default function SponsorsAdminPage() {
  const supabase = createClient();
  const { confirm, modal } = useConfirm();
  const [selectMode, setSelectMode] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = async (tierItems: Sponsor[], event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = tierItems.findIndex((s) => s.id === active.id);
    const newIdx = tierItems.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(tierItems, oldIdx, newIdx);
    const tier = tierItems[0].tier;
    setSponsors((prev) => [
      ...prev.filter((s) => s.tier !== tier),
      ...reordered,
    ]);
    await saveOrder(supabase, "sponsors", reordered);
  };

  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const allCheckRef = useRef<HTMLInputElement>(null);

  const fetchSponsors = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("sponsors")
      .select("*")
      .order("display_order", { ascending: true });
    if (err) setError(err.message);
    else setSponsors(data ?? []);
    setSelected(new Set());
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchSponsors();
  }, [fetchSponsors]);

  useEffect(() => {
    if (allCheckRef.current) {
      allCheckRef.current.indeterminate =
        selected.size > 0 && selected.size < sponsors.length;
    }
  }, [selected, sponsors.length]);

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
      selected.size === sponsors.length
        ? new Set()
        : new Set(sponsors.map((s) => s.id)),
    );

  const bulkSetActive = async (val: boolean) => {
    const ids = [...selected];
    const { error: err } = await supabase
      .from("sponsors")
      .update({ is_active: val })
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(
        `${ids.length} sponsor${ids.length !== 1 ? "s" : ""} ${val ? "activated" : "deactivated"}.`,
      );
      fetchSponsors();
    }
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    if (
      !(await confirm({
        title: "Delete sponsors",
        message: `Permanently delete ${ids.length} selected sponsor${ids.length !== 1 ? "s" : ""}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase
      .from("sponsors")
      .delete()
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(`Deleted ${ids.length} sponsor${ids.length !== 1 ? "s" : ""}.`);
      fetchSponsors();
    }
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      name: form.name,
      logo_url: form.logo_url,
      website_url: form.website_url || null,
      tier: form.tier,
      display_order: Number(form.display_order),
      is_active: form.is_active,
    };
    if (editingId) {
      const { error: err } = await supabase
        .from("sponsors")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Sponsor updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase.from("sponsors").insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Sponsor added.");
        resetForm();
      }
    }
    setSaving(false);
    fetchSponsors();
  };

  const handleToggleActive = async (s: Sponsor) => {
    setSponsors((prev) =>
      prev.map((i) => (i.id === s.id ? { ...i, is_active: !s.is_active } : i)),
    );
    const { error: err } = await supabase
      .from("sponsors")
      .update({ is_active: !s.is_active })
      .eq("id", s.id);
    if (err) {
      setSponsors((prev) =>
        prev.map((i) => (i.id === s.id ? { ...i, is_active: s.is_active } : i)),
      );
      notify(err.message, true);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: "Delete sponsor",
        message: "Permanently delete this sponsor? This cannot be undone.",
      }))
    )
      return;
    const { error: err } = await supabase
      .from("sponsors")
      .delete()
      .eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchSponsors();
    }
  };

  const startEdit = (s: Sponsor) => {
    setEditingId(s.id);
    setForm({
      name: s.name,
      logo_url: s.logo_url,
      website_url: s.website_url ?? "",
      tier: s.tier,
      display_order: s.display_order,
      is_active: s.is_active,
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
          <h1 className="text-2xl font-bold text-gray-900">Sponsors</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage team sponsors and their display order.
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
            + Add Sponsor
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
            {editingId ? "Edit Sponsor" : "New Sponsor"}
          </h2>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo
              </label>
              <ImageUpload
                value={form.logo_url}
                onChange={(url) => setForm({ ...form, logo_url: url })}
                folder="sponsors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Website URL
              </label>
              <input
                type="url"
                value={form.website_url}
                onChange={(e) =>
                  setForm({ ...form, website_url: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tier
              </label>
              <select
                value={form.tier}
                onChange={(e) =>
                  setForm({ ...form, tier: e.target.value as Tier })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>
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
            <div className="flex items-center gap-3 mt-6">
              <input
                type="checkbox"
                id="sp_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label
                htmlFor="sp_active"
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

      {/* Select all across groups */}
      {selectMode && !loading && sponsors.length > 0 && (
        <div className="flex items-center gap-2 mb-3 px-1">
          <input
            ref={allCheckRef}
            type="checkbox"
            checked={selected.size === sponsors.length && sponsors.length > 0}
            onChange={toggleAll}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <span className="text-xs text-gray-500">
            Select all ({sponsors.length})
          </span>
        </div>
      )}

      {/* Table — grouped by tier */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          Loading…
        </div>
      ) : sponsors.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          No sponsors yet.
        </div>
      ) : (
        <div className="space-y-6">
          {TIERS.map((tier) => {
            const tierItems = sponsors.filter((s) => s.tier === tier);
            if (tierItems.length === 0) return null;
            return (
              <div
                key={tier}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              >
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    {tier.charAt(0).toUpperCase() + tier.slice(1)}
                  </h2>
                  <span className="text-xs text-gray-400">
                    {tierItems.length} sponsor
                    {tierItems.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="overflow-x-auto">
                <DndContext
                  sensors={sensors}
                  onDragEnd={(e) => handleDragEnd(tierItems, e)}
                >
                  <SortableContext
                    items={tierItems.map((s) => s.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="w-8" />
                          {selectMode && <th className="px-4 py-2 w-10" />}
                          <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">
                            Logo
                          </th>
                          <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">
                            Name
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
                        {tierItems.map((s) => (
                          <SortableRow
                            key={s.id}
                            id={s.id}
                            className={selected.has(s.id) ? "bg-blue-50" : ""}
                          >
                            {selectMode && (
                              <td className="px-4 py-3">
                                <input
                                  type="checkbox"
                                  checked={selected.has(s.id)}
                                  onChange={() => toggleSelect(s.id)}
                                  className="w-4 h-4 text-blue-600 rounded"
                                />
                              </td>
                            )}
                            <td className="px-4 py-3">
                              {s.logo_url ? (
                                <div className="w-12 h-8 relative">
                                  <Image
                                    src={s.logo_url}
                                    alt={s.name}
                                    fill
                                    className="object-contain"
                                    unoptimized
                                  />
                                </div>
                              ) : (
                                <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-xs">
                                  —
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-gray-900 font-medium">
                              {s.name}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => handleToggleActive(s)}
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${s.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                              >
                                {s.is_active ? "Active" : "Inactive"}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => startEdit(s)}
                                  className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(s.id)}
                                  className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg"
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
            );
          })}
        </div>
      )}
      {modal}
    </div>
  );
}
