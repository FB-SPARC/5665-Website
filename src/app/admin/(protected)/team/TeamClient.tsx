"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase-browser";
import { useConfirm } from "@/hooks/useConfirm";
import type { TeamMember } from "@/types";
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
import type { MemberGroup } from "@/types";

const GROUPS = [
  { key: "mentor", label: "Mentors", badge: "Mentor", accent: "purple" },
  { key: "management", label: "Management Team", badge: "Management", accent: "blue" },
  { key: "student", label: "Students", badge: "Student", accent: "gray" },
] as const;

const ACCENT: Record<string, { head: string; text: string; pill: string }> = {
  purple: { head: "bg-purple-50", text: "text-purple-700", pill: "bg-purple-100 text-purple-700" },
  blue: { head: "bg-blue-50", text: "text-blue-700", pill: "bg-blue-100 text-blue-700" },
  gray: { head: "bg-gray-50", text: "text-gray-600", pill: "bg-gray-100 text-gray-500" },
};

const emptyForm = {
  name: "",
  role_en: "",
  role_tr: "",
  photo_url: "",
  member_group: "management" as MemberGroup,
  display_order: 0,
  is_active: true,
};

export default function TeamAdminPage() {
  const supabase = createClient();
  const { confirm, modal } = useConfirm();
  const [selectMode, setSelectMode] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const allCheckRef = useRef<HTMLInputElement>(null);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("team_members")
      .select("*")
      .order("display_order", { ascending: true });
    if (err) setError(err.message);
    else setMembers(data ?? []);
    setSelected(new Set());
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  useEffect(() => {
    if (allCheckRef.current) {
      allCheckRef.current.indeterminate =
        selected.size > 0 && selected.size < members.length;
    }
  }, [selected, members.length]);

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
      selected.size === members.length
        ? new Set()
        : new Set(members.map((m) => m.id)),
    );

  // ── bulk actions ─────────────────────────────────────────────────────────

  const bulkSetActive = async (val: boolean) => {
    const ids = [...selected];
    const { error: err } = await supabase
      .from("team_members")
      .update({ is_active: val })
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(
        `${ids.length} member${ids.length !== 1 ? "s" : ""} ${val ? "activated" : "deactivated"}.`,
      );
      fetchMembers();
    }
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    if (
      !(await confirm({
        title: "Delete members",
        message: `Permanently delete ${ids.length} selected member${ids.length !== 1 ? "s" : ""}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase
      .from("team_members")
      .delete()
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(`Deleted ${ids.length} member${ids.length !== 1 ? "s" : ""}.`);
      fetchMembers();
    }
  };

  // ── form ─────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      name: form.name,
      role_en: form.role_en,
      role_tr: form.role_tr,
      photo_url: form.photo_url || null,
      member_group: form.member_group,
      display_order: Number(form.display_order),
      is_active: form.is_active,
    };
    if (editingId) {
      const { error: err } = await supabase
        .from("team_members")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Member updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase
        .from("team_members")
        .insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Member added.");
        resetForm();
      }
    }
    setSaving(false);
    fetchMembers();
  };

  const handleToggle = async (
    m: TeamMember,
    field: "is_active",
  ) => {
    setMembers((prev) =>
      prev.map((i) => (i.id === m.id ? { ...i, [field]: !m[field] } : i)),
    );
    const { error: err } = await supabase
      .from("team_members")
      .update({ [field]: !m[field] })
      .eq("id", m.id);
    if (err) {
      setMembers((prev) =>
        prev.map((i) => (i.id === m.id ? { ...i, [field]: m[field] } : i)),
      );
      notify(err.message, true);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: "Delete member",
        message: "Permanently delete this team member? This cannot be undone.",
      }))
    )
      return;
    const { error: err } = await supabase
      .from("team_members")
      .delete()
      .eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchMembers();
    }
  };

  const startEdit = (m: TeamMember) => {
    setEditingId(m.id);
    setForm({
      name: m.name,
      role_en: m.role_en,
      role_tr: m.role_tr,
      photo_url: m.photo_url ?? "",
      member_group: m.member_group,
      display_order: m.display_order,
      is_active: m.is_active,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };


  const handleGroupDragEnd = async (
    event: DragEndEvent,
    group: TeamMember[],
  ) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = group.findIndex((m) => m.id === active.id);
    const newIdx = group.findIndex((m) => m.id === over.id);
    const reordered = arrayMove(group, oldIdx, newIdx);
    // Render filters by group, so only each group's internal order matters.
    const otherGroup = members.filter((m) => !group.some((g) => g.id === m.id));
    setMembers([...otherGroup, ...reordered]);
    await saveOrder(supabase, "team_members", reordered);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage team members and mentors.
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
              setForm((f) => ({ ...f, display_order: members.length }));
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            + Add Member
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

      {/* Bulk bar */}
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

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            {editingId ? "Edit Member" : "New Member"}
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
                Photo
              </label>
              <ImageUpload
                value={form.photo_url}
                onChange={(url) => setForm({ ...form, photo_url: url })}
                folder="team"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role (EN)
              </label>
              <input
                type="text"
                required
                value={form.role_en}
                onChange={(e) => setForm({ ...form, role_en: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role (TR)
              </label>
              <input
                type="text"
                required
                value={form.role_tr}
                onChange={(e) => setForm({ ...form, role_tr: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            <div className="flex items-center gap-6 mt-6">
              <label className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Group</span>
                <select
                  id="member_group"
                  value={form.member_group}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      member_group: e.target.value as MemberGroup,
                    })
                  }
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {GROUPS.map((g) => (
                    <option key={g.key} value={g.key}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  id="tm_active"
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

      {/* Tables */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          Loading…
        </div>
      ) : members.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          No team members yet.
        </div>
      ) : (
        <div className="space-y-4">
          {selectMode && members.length > 0 && (
            <div className="flex items-center gap-3 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg">
              <input
                ref={allCheckRef}
                type="checkbox"
                checked={selected.size === members.length && members.length > 0}
                onChange={toggleAll}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm text-gray-500">Select all members</span>
            </div>
          )}

          {GROUPS.map(({ key, label, accent }) => {
            const group = members.filter((m) => m.member_group === key);
            return group.length === 0 ? null : (
              <div
                key={label}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              >
                {/* Group header */}
                <div
                  className={`px-4 py-2.5 border-b border-gray-100 flex items-center gap-2 ${ACCENT[accent].head}`}
                >
                  <span
                    className={`text-xs font-semibold uppercase tracking-wide ${ACCENT[accent].text}`}
                  >
                    {label}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      accent === "purple"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {group.length}
                  </span>
                </div>
                <div className="overflow-x-auto">
                <DndContext
                  sensors={sensors}
                  onDragEnd={(e) => handleGroupDragEnd(e, group)}
                >
                  <SortableContext
                    items={group.map((m) => m.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50">
                          <th className="w-8" />
                          {selectMode && <th className="px-4 py-2 w-10" />}
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Photo
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Name
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Role (EN)
                          </th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Role (TR)
                          </th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Mentor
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
                        {group.map((m) => (
                          <SortableRow
                            key={m.id}
                            id={m.id}
                            className={selected.has(m.id) ? "bg-blue-50" : ""}
                          >
                            {selectMode && (
                              <td className="px-4 py-3">
                                <input
                                  type="checkbox"
                                  checked={selected.has(m.id)}
                                  onChange={() => toggleSelect(m.id)}
                                  className="w-4 h-4 text-blue-600 rounded"
                                />
                              </td>
                            )}
                            <td className="px-4 py-3">
                              {m.photo_url ? (
                                <div className="w-9 h-9 relative rounded-full overflow-hidden">
                                  <Image
                                    src={m.photo_url}
                                    alt={m.name}
                                    fill
                                    className="object-cover"
                                    unoptimized
                                  />
                                </div>
                              ) : (
                                <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 text-xs font-bold">
                                  {m.name[0]}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-gray-900 font-medium">
                              {m.name}
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              {m.role_en}
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              {m.role_tr}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${ACCENT[GROUPS.find((g) => g.key === m.member_group)?.accent ?? "gray"].pill}`}
                              >
                                {GROUPS.find((g) => g.key === m.member_group)?.badge ?? m.member_group}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => handleToggle(m, "is_active")}
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${m.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                              >
                                {m.is_active ? "Active" : "Inactive"}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => startEdit(m)}
                                  className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(m.id)}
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
