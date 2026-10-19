"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useConfirm } from "@/hooks/useConfirm";
import type { Award } from "@/types";
import { saveOrder } from "@/lib/admin-reorder";
import SortableRow from "@/components/admin/SortableRow";
import AwardImagesEditor from "@/components/admin/AwardImagesEditor";
import AwardVisual from "@/components/awards/AwardVisual";
import { awardReference } from "@/lib/award-reference";
import { awardOverrideUrl, awardPhotoError } from "@/lib/award-photo-upload";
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

// ── types ────────────────────────────────────────────────────────────────────

type TBAAward = {
  uid: string;
  name: string;
  event_key: string;
  event_name: string;
  year: number;
  award_type: number;
};

const emptyForm = {
  title_en: "",
  title_tr: "",
  event_en: "",
  event_tr: "",
  year: new Date().getFullYear(),
  category_en: "",
  category_tr: "",
  display_order: 0,
  is_active: true,
  image_override_url: "",
};
type FormState = typeof emptyForm;

// ── helpers ──────────────────────────────────────────────────────────────────

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const labelClass = "block text-sm font-medium text-gray-700 mb-1";

function isDuplicate(tba: TBAAward, existing: Award[]) {
  return existing.some(
    (a) =>
      a.title_en.toLowerCase() === tba.name.toLowerCase() &&
      a.year === tba.year &&
      a.event_en.toLowerCase() === tba.event_name.toLowerCase(),
  );
}

// ── component ────────────────────────────────────────────────────────────────

export default function AwardsAdminPage() {
  const supabase = createClient();
  const { confirm, modal } = useConfirm();
  const [selectMode, setSelectMode] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = async (yearItems: Award[], event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = yearItems.findIndex((a) => a.id === active.id);
    const newIdx = yearItems.findIndex((a) => a.id === over.id);
    const reordered = arrayMove(yearItems, oldIdx, newIdx);
    const year = yearItems[0].year;
    setAwards((prev) => [...prev.filter((a) => a.year !== year), ...reordered]);
    await saveOrder(supabase, "awards", reordered);
  };

  const [awards, setAwards] = useState<Award[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [imageAwardId, setImageAwardId] = useState<string | null>(null);
  const imageAward = awards.find((award) => award.id === imageAwardId);

  // bulk select
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const allCheckRef = useRef<HTMLInputElement>(null);

  // streak callout
  const [streakDescEn, setStreakDescEn] = useState("");
  const [streakDescTr, setStreakDescTr] = useState("");
  const [streakSaving, setStreakSaving] = useState(false);
  const [streakDirty, setStreakDirty] = useState(false);

  // TBA
  const [showTBA, setShowTBA] = useState(false);
  const [tbaYear, setTbaYear] = useState(new Date().getFullYear());
  const [tbaLoading, setTbaLoading] = useState(false);
  const [tbaError, setTbaError] = useState("");
  const [tbaAwards, setTbaAwards] = useState<TBAAward[]>([]);
  const [tbaSelected, setTbaSelected] = useState<Set<string>>(new Set());
  const [tbaImporting, setTbaImporting] = useState(false);

  // ── data ─────────────────────────────────────────────────────────────────

  const fetchAwards = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("awards")
      .select("*")
      .order("year", { ascending: false })
      .order("display_order", { ascending: true });
    if (err) setError(err.message);
    else setAwards(data ?? []);
    setSelected(new Set());
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchStreakDesc = useCallback(async () => {
    const { data } = await supabase
      .from("site_settings")
      .select("key, value_en")
      .in("key", ["award_streak_desc_en", "award_streak_desc_tr"]);
    const get = (k: string) => data?.find((d) => d.key === k)?.value_en ?? "";
    setStreakDescEn(get("award_streak_desc_en"));
    setStreakDescTr(get("award_streak_desc_tr"));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saveStreakDesc = async () => {
    setStreakSaving(true);
    await Promise.all([
      supabase
        .from("site_settings")
        .upsert(
          { key: "award_streak_desc_en", value_en: streakDescEn },
          { onConflict: "key" },
        ),
      supabase
        .from("site_settings")
        .upsert(
          { key: "award_streak_desc_tr", value_en: streakDescTr },
          { onConflict: "key" },
        ),
    ]);
    setStreakSaving(false);
    setStreakDirty(false);
    notify("Streak callout saved.");
  };

  useEffect(() => {
    fetchAwards();
    fetchStreakDesc();
  }, [fetchAwards, fetchStreakDesc]);

  useEffect(() => {
    if (allCheckRef.current) {
      allCheckRef.current.indeterminate =
        selected.size > 0 && selected.size < awards.length;
    }
  }, [selected, awards.length]);

  const notify = (msg: string, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => {
      setError("");
      setSuccess("");
    }, 3500);
  };

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleAll = () =>
    setSelected(
      selected.size === awards.length
        ? new Set()
        : new Set(awards.map((a) => a.id)),
    );

  // ── bulk actions ─────────────────────────────────────────────────────────

  const bulkSetActive = async (val: boolean) => {
    const ids = [...selected];
    const { error: err } = await supabase
      .from("awards")
      .update({ is_active: val })
      .in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(
        `${ids.length} award${ids.length !== 1 ? "s" : ""} ${val ? "activated" : "deactivated"}.`,
      );
      fetchAwards();
    }
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    if (
      !(await confirm({
        title: "Delete awards",
        message: `Permanently delete ${ids.length} selected award${ids.length !== 1 ? "s" : ""}? This cannot be undone.`,
      }))
    )
      return;
    const { error: err } = await supabase.from("awards").delete().in("id", ids);
    if (err) notify(err.message, true);
    else {
      notify(`Deleted ${ids.length} award${ids.length !== 1 ? "s" : ""}.`);
      fetchAwards();
    }
  };

  // ── manual form ──────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    let imageOverride: string | null;
    try { imageOverride = awardOverrideUrl(form.image_override_url); }
    catch (err) { notify(awardPhotoError(err), true); return; }
    setSaving(true);
    setError("");
    const payload = {
      title_en: form.title_en,
      title_tr: form.title_tr,
      event_en: form.event_en,
      event_tr: form.event_tr,
      year: Number(form.year),
      category_en: form.category_en || null,
      category_tr: form.category_tr || null,
      display_order: Number(form.display_order),
      is_active: form.is_active,
      image_override_url: imageOverride,
    };
    if (editingId) {
      const { error: err } = await supabase
        .from("awards")
        .update(payload)
        .eq("id", editingId);
      if (err) notify(awardPhotoError(err), true);
      else {
        notify("Award updated.");
        resetForm();
      }
    } else {
      const { error: err } = await supabase.from("awards").insert(payload);
      if (err) notify(awardPhotoError(err), true);
      else {
        notify("Award added.");
        resetForm();
      }
    }
    setSaving(false);
    fetchAwards();
  };

  const handleToggleActive = async (award: Award) => {
    setAwards((prev) =>
      prev.map((a) =>
        a.id === award.id ? { ...a, is_active: !award.is_active } : a,
      ),
    );
    const { error: err } = await supabase
      .from("awards")
      .update({ is_active: !award.is_active })
      .eq("id", award.id);
    if (err) {
      setAwards((prev) =>
        prev.map((a) =>
          a.id === award.id ? { ...a, is_active: award.is_active } : a,
        ),
      );
      notify(err.message, true);
    }
  };

  const handleToggleGolden = async (award: Award) => {
    setAwards((prev) =>
      prev.map((a) =>
        a.id === award.id ? { ...a, golden_border: !award.golden_border } : a,
      ),
    );
    const { error: err } = await supabase
      .from("awards")
      .update({ golden_border: !award.golden_border })
      .eq("id", award.id);
    if (err) {
      setAwards((prev) =>
        prev.map((a) =>
          a.id === award.id ? { ...a, golden_border: award.golden_border } : a,
        ),
      );
      notify(err.message, true);
    }
  };

  const handleToggleHome = async (award: Award) => {
    if (award.home_order !== null) {
      const slot = award.home_order;
      // Optimistic: clear this slot and compact others down
      setAwards((prev) =>
        prev.map((a) => {
          if (a.id === award.id) return { ...a, home_order: null };
          if (a.home_order !== null && a.home_order > slot)
            return { ...a, home_order: a.home_order - 1 };
          return a;
        }),
      );
      const { error: err } = await supabase
        .from("awards")
        .update({ home_order: null })
        .eq("id", award.id);
      if (err) {
        notify(err.message, true);
        fetchAwards(); // revert on error
        return;
      }
      const toShift = awards.filter(
        (a) => a.home_order !== null && a.home_order > slot,
      );
      await Promise.all(
        toShift.map((a) =>
          supabase
            .from("awards")
            .update({ home_order: a.home_order! - 1 })
            .eq("id", a.id),
        ),
      );
    } else {
      const used = awards
        .map((a) => a.home_order)
        .filter((o): o is number => o !== null);
      if (used.length >= 6) {
        notify("Maximum 6 awards can be shown on the home page.", true);
        return;
      }
      const nextSlot = Math.max(0, ...used) + 1;
      // Optimistic
      setAwards((prev) =>
        prev.map((a) =>
          a.id === award.id ? { ...a, home_order: nextSlot } : a,
        ),
      );
      const { error: err } = await supabase
        .from("awards")
        .update({ home_order: nextSlot })
        .eq("id", award.id);
      if (err) {
        setAwards((prev) =>
          prev.map((a) => (a.id === award.id ? { ...a, home_order: null } : a)),
        );
        notify(err.message, true);
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !(await confirm({
        title: "Delete award",
        message: "Permanently delete this award? This cannot be undone.",
      }))
    )
      return;
    const { error: err } = await supabase.from("awards").delete().eq("id", id);
    if (err) notify(err.message, true);
    else {
      notify("Deleted.");
      fetchAwards();
    }
  };

  const startEdit = (award: Award) => {
    setEditingId(award.id);
    setForm({
      title_en: award.title_en,
      title_tr: award.title_tr,
      event_en: award.event_en,
      event_tr: award.event_tr,
      year: award.year,
      category_en: award.category_en ?? "",
      category_tr: award.category_tr ?? "",
      display_order: award.display_order,
      is_active: award.is_active,
      image_override_url: award.image_override_url ?? "",
    });
    setShowForm(true);
    setShowTBA(false);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // ── TBA ──────────────────────────────────────────────────────────────────

  const fetchTBA = async () => {
    setTbaLoading(true);
    setTbaError("");
    setTbaAwards([]);
    setTbaSelected(new Set());
    try {
      const res = await fetch(`/api/tba/awards?year=${tbaYear}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "TBA fetch failed");
      setTbaAwards(json.awards ?? []);
    } catch (err: unknown) {
      setTbaError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setTbaLoading(false);
    }
  };

  const toggleTbaSelect = (uid: string) =>
    setTbaSelected((prev) => {
      const n = new Set(prev);
      n.has(uid) ? n.delete(uid) : n.add(uid);
      return n;
    });

  const selectAllTba = () =>
    setTbaSelected(
      new Set(
        tbaAwards.filter((a) => !isDuplicate(a, awards)).map((a) => a.uid),
      ),
    );

  const importSelected = async () => {
    const toImport = tbaAwards.filter(
      (a) => tbaSelected.has(a.uid) && !isDuplicate(a, awards),
    );
    if (toImport.length === 0) return;
    setTbaImporting(true);
    const rows = toImport.map((a) => ({
      title_en: a.name,
      title_tr: a.name,
      event_en: a.event_name,
      event_tr: a.event_name,
      year: a.year,
      category_en: null,
      category_tr: null,
      display_order: 0,
      is_active: true,
    }));
    const { error: err } = await supabase.from("awards").insert(rows);
    setTbaImporting(false);
    if (err) {
      setTbaError(err.message);
    } else {
      notify(
        `Imported ${rows.length} award${rows.length !== 1 ? "s" : ""} from TBA.`,
      );
      setTbaAwards([]);
      setTbaSelected(new Set());
      fetchAwards();
    }
  };

  const importableCount = tbaAwards.filter(
    (a) => !isDuplicate(a, awards) && tbaSelected.has(a.uid),
  ).length;

  // ── render ───────────────────────────────────────────────────────────────

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Awards</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage team awards and achievements.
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
              setShowTBA((v) => !v);
              setShowForm(false);
            }}
            className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-colors ${
              showTBA
                ? "bg-orange-50 border-orange-300 text-orange-700"
                : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <span className="mr-1.5">⚡</span>Import from TBA
          </button>
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
              setShowTBA(false);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            + Add Award
          </button>
        </div>
      </div>

      {/* Toasts */}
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

      {/* Streak callout editor */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              🏆 Streak Callout Text
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Shown as a banner on the public Awards page.
            </p>
          </div>
          <button
            onClick={saveStreakDesc}
            disabled={streakSaving || !streakDirty}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 rounded-lg transition-colors"
          >
            {streakSaving ? "Saving…" : "Save"}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              English
            </label>
            <textarea
              rows={2}
              value={streakDescEn}
              onChange={(e) => {
                setStreakDescEn(e.target.value);
                setStreakDirty(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              placeholder="We hold the 2nd longest consecutive event award streak in FRC history…"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Turkish
            </label>
            <textarea
              rows={2}
              value={streakDescTr}
              onChange={(e) => {
                setStreakDescTr(e.target.value);
                setStreakDirty(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              placeholder="FRC tarihinde en uzun ardışık etkinlik ödül serisinde 2. sıradayız…"
            />
          </div>
        </div>
      </div>

      {/* Select all across groups */}
      {selectMode && !loading && awards.length > 0 && (
        <div className="flex items-center gap-2 mb-3 px-1">
          <input
            ref={allCheckRef}
            type="checkbox"
            checked={selected.size === awards.length && awards.length > 0}
            onChange={toggleAll}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <span className="text-xs text-gray-500">
            Select all ({awards.length})
          </span>
        </div>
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

      {/* TBA Import Panel */}
      {showTBA && (
        <div className="bg-white rounded-xl border border-orange-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">⚡</span>
            <h2 className="text-base font-semibold text-gray-900">
              Import from The Blue Alliance
            </h2>
            <span className="text-xs text-gray-400 ml-auto">frc5665</span>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <input
              type="number"
              min={2015}
              max={new Date().getFullYear()}
              value={tbaYear}
              onChange={(e) => setTbaYear(Number(e.target.value))}
              className="w-28 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <button
              onClick={fetchTBA}
              disabled={tbaLoading}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white text-sm font-semibold rounded-lg"
            >
              {tbaLoading ? "Fetching…" : "Fetch Awards"}
            </button>
            {tbaAwards.length > 0 && (
              <span className="text-xs text-gray-500">
                {tbaAwards.length} award{tbaAwards.length !== 1 ? "s" : ""}{" "}
                found
              </span>
            )}
          </div>
          {tbaError && (
            <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
              {tbaError.includes("TBA_API_KEY") ? (
                <>
                  Add{" "}
                  <code className="font-mono bg-red-100 px-1 rounded">
                    TBA_API_KEY
                  </code>{" "}
                  to your{" "}
                  <code className="font-mono bg-red-100 px-1 rounded">
                    .env.local
                  </code>
                </>
              ) : (
                tbaError
              )}
            </p>
          )}
          {tbaAwards.length > 0 && (
            <>
              <div className="flex items-center gap-3 mb-3">
                <button
                  onClick={selectAllTba}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Select all importable
                </button>
                <button
                  onClick={() => setTbaSelected(new Set())}
                  className="text-xs text-gray-500 hover:underline"
                >
                  Deselect all
                </button>
                <div className="ml-auto">
                  <button
                    onClick={importSelected}
                    disabled={importableCount === 0 || tbaImporting}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold rounded-lg"
                  >
                    {tbaImporting
                      ? "Importing…"
                      : `Import ${importableCount > 0 ? importableCount : ""} Selected`}
                  </button>
                </div>
              </div>
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
                {tbaAwards.map((a) => {
                  const dup = isDuplicate(a, awards);
                  const sel = tbaSelected.has(a.uid);
                  return (
                    <label
                      key={a.uid}
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
                        dup
                          ? "bg-gray-50 opacity-60 cursor-not-allowed"
                          : sel
                            ? "bg-blue-50"
                            : "hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={sel}
                        disabled={dup}
                        onChange={() => toggleTbaSelect(a.uid)}
                        className="w-4 h-4 text-blue-600 rounded shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {a.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {a.event_name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono text-gray-400">
                          {a.year}
                        </span>
                        {dup && (
                          <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                            Already added
                          </span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-gray-400">
                Turkish translations will mirror English on import — edit them
                afterwards.
              </p>
            </>
          )}
        </div>
      )}

      {/* Manual form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            {editingId ? "Edit Award" : "New Award"}
          </h2>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className={labelClass}>Title (English)</label>
              <input
                type="text"
                required
                value={form.title_en}
                onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                className={inputClass}
                placeholder="e.g. Chairman's Award"
              />
            </div>
            <div>
              <label className={labelClass}>Title (Turkish)</label>
              <input
                type="text"
                required
                value={form.title_tr}
                onChange={(e) => setForm({ ...form, title_tr: e.target.value })}
                className={inputClass}
                placeholder="e.g. Başkan Ödülü"
              />
            </div>
            <div>
              <label className={labelClass}>Event (English)</label>
              <input
                type="text"
                required
                value={form.event_en}
                onChange={(e) => setForm({ ...form, event_en: e.target.value })}
                className={inputClass}
                placeholder="e.g. FIRST Turkey Regional"
              />
            </div>
            <div>
              <label className={labelClass}>Event (Turkish)</label>
              <input
                type="text"
                required
                value={form.event_tr}
                onChange={(e) => setForm({ ...form, event_tr: e.target.value })}
                className={inputClass}
                placeholder="e.g. FIRST Türkiye Bölgesi"
              />
            </div>
            <div>
              <label className={labelClass}>Category (English)</label>
              <input
                type="text"
                value={form.category_en}
                onChange={(e) =>
                  setForm({ ...form, category_en: e.target.value })
                }
                className={inputClass}
                placeholder="e.g. Impact (optional)"
              />
            </div>
            <div>
              <label className={labelClass}>Category (Turkish)</label>
              <input
                type="text"
                value={form.category_tr}
                onChange={(e) =>
                  setForm({ ...form, category_tr: e.target.value })
                }
                className={inputClass}
                placeholder="e.g. Etki (optional)"
              />
            </div>
            <div>
              <label className={labelClass}>Year</label>
              <input
                type="number"
                required
                min={2000}
                max={2100}
                value={form.year}
                onChange={(e) =>
                  setForm({ ...form, year: Number(e.target.value) })
                }
                className={inputClass}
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
            <div className="sm:col-span-2">
              <label htmlFor="award-form-image-url" className={labelClass}>Manual award image URL (optional)</label>
              <input id="award-form-image-url" type="url" value={form.image_override_url} onChange={(event) => setForm({ ...form, image_override_url: event.target.value })} className={inputClass} placeholder="https://…" />
              <p className="text-xs text-gray-500 mt-1">Leave empty to find the trophy image automatically. Uploaded overrides and team photos can be added through Images & photos after saving.</p>
              <div className="flex items-center gap-4 mt-4">
                <AwardVisual award={form} reference={awardReference(form)} manual={Boolean(form.image_override_url.trim())} />
                <p className="text-xs text-gray-500">{form.image_override_url.trim() ? "Manual image preview" : "Automatic image preview"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <input
                type="checkbox"
                id="award_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label
                htmlFor="award_active"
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

      {imageAward && <AwardImagesEditor key={imageAward.id} award={imageAward} onChange={(updated) => setAwards((previous) => previous.map((award) => award.id === updated.id ? updated : award))} onClose={() => setImageAwardId(null)} />}

      {/* Table — grouped by year */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          Loading…
        </div>
      ) : awards.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          No awards yet.
        </div>
      ) : (
        <div className="space-y-6">
          {[...new Set(awards.map((a) => a.year))]
            .sort((a, b) => b - a)
            .map((year) => {
              const yearItems = awards.filter((a) => a.year === year);
              return (
                <div
                  key={year}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden"
                >
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      {year}
                    </h2>
                    <span className="text-xs text-gray-400">
                      {yearItems.length} award
                      {yearItems.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                  <DndContext
                    sensors={sensors}
                    onDragEnd={(e) => handleDragEnd(yearItems, e)}
                  >
                    <SortableContext
                      items={yearItems.map((a) => a.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="w-8" />
                            {selectMode && <th className="px-4 py-2 w-10" />}
                            <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">
                              Title EN
                            </th>
                            <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">
                              Title TR
                            </th>
                            <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium hidden sm:table-cell">
                              Event
                            </th>
                            <th className="text-left px-4 py-2 text-xs text-gray-500 font-medium">
                              Category
                            </th>
                            <th className="text-center px-4 py-2 text-xs text-gray-500 font-medium w-20">
                              Active
                            </th>
                            <th className="text-center px-4 py-2 text-xs text-gray-500 font-medium w-16">
                              Home
                            </th>
                            <th className="text-center px-4 py-2 text-xs text-gray-500 font-medium w-16">
                              Gold
                            </th>
                            <th className="text-right px-4 py-2 text-xs text-gray-500 font-medium">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {yearItems.map((award) => (
                            <SortableRow
                              key={award.id}
                              id={award.id}
                              className={
                                selected.has(award.id) ? "bg-blue-50" : ""
                              }
                            >
                              {selectMode && (
                                <td className="px-4 py-3">
                                  <input
                                    type="checkbox"
                                    checked={selected.has(award.id)}
                                    onChange={() => toggleSelect(award.id)}
                                    className="w-4 h-4 text-blue-600 rounded"
                                  />
                                </td>
                              )}
                              <td className="px-4 py-3 text-gray-900 font-medium max-w-[160px] truncate">
                                {award.title_en}
                              </td>
                              <td className="px-4 py-3 text-gray-700 max-w-[160px] truncate">
                                {award.title_tr}
                              </td>
                              <td className="px-4 py-3 text-gray-600 max-w-[160px] truncate hidden sm:table-cell">
                                {award.event_en}
                              </td>
                              <td className="px-4 py-3 text-gray-500">
                                {award.category_en ?? "—"}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <button
                                  onClick={() => handleToggleActive(award)}
                                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${award.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                                >
                                  {award.is_active ? "Active" : "Inactive"}
                                </button>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <button
                                  onClick={() => handleToggleHome(award)}
                                  className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-colors ${
                                    award.home_order !== null
                                      ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                                      : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                                  }`}
                                  title={
                                    award.home_order !== null
                                      ? `Home slot ${award.home_order} — click to remove`
                                      : "Add to home page"
                                  }
                                >
                                  {award.home_order !== null
                                    ? award.home_order
                                    : "—"}
                                </button>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={award.golden_border}
                                  onChange={() => handleToggleGolden(award)}
                                  className="w-4 h-4 rounded accent-yellow-500"
                                  title="Golden border on public card"
                                />
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => { setImageAwardId(award.id); setShowForm(false); setShowTBA(false); document.querySelector("main")?.scrollTo({ top: 0, behavior: "instant" }); }}
                                    className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 whitespace-nowrap"
                                  >Images & photos</button>
                                  <button
                                    onClick={() => startEdit(award)}
                                    className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDelete(award.id)}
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
              );
            })}
        </div>
      )}
      {modal}
    </div>
  );
}
