"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase-browser";
import MarkdownEditor from "@/components/admin/MarkdownEditor";
import { useConfirm } from "@/hooks/useConfirm";
import type { Project } from "@/types";
import { saveOrder } from "@/lib/admin-reorder";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  arrayMove,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CSSProperties } from "react";
import ImageUpload from "@/components/admin/ImageUpload";
import PdfUpload from "@/components/admin/PdfUpload";

// Only tables created with these columns (actfirst_projects) pass `withCategory`.
const CATEGORIES = ["project", "book", "video", "poster", "education", "other"] as const;

const emptyForm = {
  slug: "",
  title_en: "",
  title_tr: "",
  description_en: "",
  description_tr: "",
  cover_image_url: "",
  category: "project",
  link_url: "",
  display_order: 0,
  is_active: true,
};

interface DraggableProjectCardProps {
  p: Project & { display_order?: number };
  selectMode: boolean;
  selected: boolean;
  onSelect: () => void;
  onToggleActive: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function DraggableProjectCard({
  p,
  selectMode,
  selected,
  onSelect,
  onToggleActive,
  onEdit,
  onDelete,
}: DraggableProjectCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: p.id });
  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: "relative",
    zIndex: isDragging ? 10 : undefined,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-xl border overflow-hidden transition-colors ${selected ? "border-blue-400 ring-2 ring-blue-200" : "border-gray-200"}`}
    >
      <div className="relative">
        {p.cover_image_url ? (
          <div className="h-36 relative">
            <Image
              src={p.cover_image_url}
              alt={p.title_en}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="h-36 bg-gray-100 flex items-center justify-center text-gray-300 text-2xl">
            📁
          </div>
        )}
        {selectMode && (
          <label className="absolute top-2 left-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selected}
              onChange={onSelect}
              className="w-4 h-4 text-blue-600 rounded shadow"
            />
          </label>
        )}
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="absolute top-2 right-2 cursor-grab active:cursor-grabbing bg-white/80 hover:bg-white rounded p-1 text-gray-400 hover:text-gray-700 transition-colors touch-none"
          aria-label="Drag to reorder"
          {...listeners}
          {...attributes}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <circle cx="9" cy="5" r="1.5" />
            <circle cx="15" cy="5" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="19" r="1.5" />
            <circle cx="15" cy="19" r="1.5" />
          </svg>
        </button>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-sm font-semibold text-gray-900">{p.title_en}</h3>
          <button
            onClick={onToggleActive}
            className={`shrink-0 inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${p.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
          >
            {p.is_active ? "Active" : "Inactive"}
          </button>
        </div>
        <p className="text-xs text-gray-500 mb-1">{p.title_tr}</p>
        <p className="text-xs font-mono text-gray-400 mb-3">/{p.slug}</p>
        {p.description_en && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-3">
            {p.description_en}
          </p>
        )}
        <div className="flex items-center gap-2">
          <button
            onClick={onEdit}
            className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg border border-red-200"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsAdminPage({
  table = "projects",
  heading = "Projects",
  subtitle = "Manage community and engineering projects.",
  urlPrefix = "/projects/",
  withCategory = false,
}: {
  withCategory?: boolean;
  table?: string;
  heading?: string;
  subtitle?: string;
  urlPrefix?: string;
}) {
  const supabase = createClient();
  const { confirm, modal } = useConfirm();
  const [selectMode, setSelectMode] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = projects.findIndex((p) => p.id === active.id);
    const newIdx = projects.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(projects, oldIdx, newIdx);
    setProjects(reordered);
    await saveOrder(
      supabase,
      table,
      reordered as unknown as { id: string }[],
    );
  };

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [selected, setSelected] = useState<Set<string>>(new Set());

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from(table)
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (err) setError(err.message);
    else setProjects(data ?? []);
    setSelected(new Set());
    setLoading(false);
  }, [table]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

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
      selected.size === projects.length
        ? new Set()
        : new Set(projects.map((p) => p.id)),
    );

  const bulkSetActive = async (val: boolean) => {
    const ids = [...selected];
    const { error: err } = await supabase
      .from(table)
      .update({ is_active: val })
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(
        `${ids.length} project${ids.length !== 1 ? "s" : ""} ${val ? "activated" : "deactivated"}.`,
      );
      fetchProjects();
    }
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    if (
      !(await confirm({
        title: "Delete projects",
        message: `Permanently delete ${ids.length} selected project${ids.length !== 1 ? "s" : ""}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase
      .from(table)
      .delete()
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(`Deleted ${ids.length} project${ids.length !== 1 ? "s" : ""}.`);
      fetchProjects();
    }
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      slug: form.slug,
      title_en: form.title_en,
      title_tr: form.title_tr,
      description_en: form.description_en || null,
      description_tr: form.description_tr || null,
      cover_image_url: form.cover_image_url || null,
      display_order: Number(form.display_order),
      is_active: form.is_active,
      ...(withCategory && {
        category: form.category,
        link_url: form.link_url.trim() || null,
      }),
    };
    if (editingId) {
      const { error: err } = await supabase
        .from(table)
        .update(payload)
        .eq("id", editingId);
      if (err) notify(err.message, true);
      else {
        notify("Project updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase.from(table).insert(payload);
      if (err) notify(err.message, true);
      else {
        notify("Project added.");
        resetForm();
      }
    }
    setSaving(false);
    fetchProjects();
  };

  const handleToggleActive = async (p: Project) => {
    setProjects((prev) =>
      prev.map((i) => (i.id === p.id ? { ...i, is_active: !p.is_active } : i)),
    );
    const { error: err } = await supabase
      .from(table)
      .update({ is_active: !p.is_active })
      .eq("id", p.id);
    if (err) {
      setProjects((prev) =>
        prev.map((i) => (i.id === p.id ? { ...i, is_active: p.is_active } : i)),
      );
      notify(err.message, true);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: "Delete project",
        message: "Permanently delete this project? This cannot be undone.",
      }))
    )
      return;
    const { error: err } = await supabase
      .from(table)
      .delete()
      .eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchProjects();
    }
  };

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setForm({
      slug: p.slug,
      title_en: p.title_en,
      title_tr: p.title_tr,
      description_en: p.description_en ?? "",
      description_tr: p.description_tr ?? "",
      cover_image_url: p.cover_image_url ?? "",
      category: p.category ?? "project",
      link_url: p.link_url ?? "",
      display_order:
        (p as Project & { display_order?: number }).display_order ?? 0,
      is_active: p.is_active,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const toSlug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const handleTitleChange = (val: string) =>
    setForm((f) => ({ ...f, title_en: val, slug: f.slug || toSlug(val) }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{heading}</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {subtitle}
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
              setForm((f) => ({ ...f, display_order: projects.length }));
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            + Add Project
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
            {editingId ? "Edit Project" : "New Project"}
          </h2>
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
                  onChange={(e) => handleTitleChange(e.target.value)}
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
                  onChange={(e) =>
                    setForm({ ...form, title_tr: e.target.value })
                  }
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
                    placeholder="my-project-slug"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, slug: toSlug(form.title_en) })
                    }
                    className="px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg shrink-0"
                  >
                    Auto-generate
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  URL: {urlPrefix}
                  <span className="font-mono">
                    {form.slug || toSlug(form.title_en) || "…"}
                  </span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cover Image
                </label>
                <ImageUpload
                  value={form.cover_image_url}
                  onChange={(url) => setForm({ ...form, cover_image_url: url })}
                  folder={table}
                />
              </div>
              {withCategory && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm capitalize"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {form.category === "book" || form.category === "poster" ? "PDF or link" : "Link (YouTube video, website…)"}
                    </label>
                    {form.category === "book" || form.category === "poster" ? (
                      <PdfUpload
                        value={form.link_url}
                        onChange={(url) => setForm({ ...form, link_url: url })}
                        folder={table}
                      />
                    ) : (
                      <input
                        type="url"
                        value={form.link_url}
                        onChange={(e) => setForm({ ...form, link_url: e.target.value })}
                        placeholder="https://"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    )}
                  </div>
                </>
              )}
            </div>
            <MarkdownEditor
              label="Description (EN)"
              value={form.description_en}
              onChange={(val) => setForm({ ...form, description_en: val })}
            />
            <MarkdownEditor
              label="Description (TR)"
              value={form.description_tr}
              onChange={(val) => setForm({ ...form, description_tr: val })}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="proj_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label
                htmlFor="proj_active"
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

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          Loading…
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          No projects yet.
        </div>
      ) : (
        <>
          {/* Select all for card grid */}
          {selectMode && (
            <div className="flex items-center gap-2 mb-3 px-1">
              <input
                type="checkbox"
                checked={
                  selected.size === projects.length && projects.length > 0
                }
                ref={(el) => {
                  if (el)
                    el.indeterminate =
                      selected.size > 0 && selected.size < projects.length;
                }}
                onChange={toggleAll}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-xs text-gray-500">
                Select all ({projects.length})
              </span>
            </div>
          )}
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <SortableContext
              items={projects.map((p) => p.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.map((p) => (
                  <DraggableProjectCard
                    key={p.id}
                    p={p}
                    selectMode={selectMode}
                    selected={selected.has(p.id)}
                    onSelect={() => toggleSelect(p.id)}
                    onToggleActive={() => handleToggleActive(p)}
                    onEdit={() => startEdit(p)}
                    onDelete={() => handleDelete(p.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </>
      )}
      {modal}
    </div>
  );
}
