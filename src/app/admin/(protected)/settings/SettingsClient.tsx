"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import MarkdownEditor from "@/components/admin/MarkdownEditor";
import PdfUpload from "@/components/admin/PdfUpload";

type SettingDef = {
  key: string;
  label: string;
  hasTr: boolean;
  multiline?: boolean;
  markdown?: boolean;
  toggle?: boolean;
  pdf?: boolean;
};

type Section = {
  title: string;
  settings: SettingDef[];
};

export const SECTIONS: (Section & { id: string })[] = [
  {
    id: "hero",
    title: "Hero Section",
    settings: [
      { key: "hero_tagline_en", label: "Hero Tagline (English)", hasTr: false },
      { key: "hero_tagline_tr", label: "Hero Tagline (Turkish)", hasTr: false },
      {
        key: "hero_image_url",
        label: "Hero Background Image URL",
        hasTr: false,
      },
    ],
  },
  {
    id: "announcement",
    title: "Announcement Banner",
    settings: [
      {
        key: "announcement_enabled",
        label: "Show Announcement Banner",
        hasTr: false,
        toggle: true,
      },
      {
        key: "announcement_text",
        label: "Announcement Text",
        hasTr: true,
        markdown: true,
      },
    ],
  },
  {
    id: "about",
    title: "About / Our Story",
    settings: [
      { key: "about_title", label: "About Title", hasTr: true },
      {
        key: "about_body",
        label: "About Body",
        hasTr: true,
        multiline: true,
      },
      { key: "about_founded", label: "Founded Year", hasTr: false },
      { key: "about_member_count", label: "Member Count", hasTr: false },
      { key: "about_award_count", label: "Award Count", hasTr: false },
      { key: "about_robot_count", label: "Robot Count", hasTr: false },
      { key: "about_graduate_count", label: "Graduate Count", hasTr: false },
      { key: "award_streak_rank", label: "Award Streak Rank (e.g. 2nd / 2.)", hasTr: true },
      {
        key: "about_values_enabled",
        label: "Show Our Values Section",
        hasTr: false,
        toggle: true,
      },
    ],
  },
  {
    id: "sponsor-cta",
    title: "Sponsor CTA",
    settings: [
      {
        key: "sponsor_cta_enabled",
        label: "Show Sponsor CTA Section",
        hasTr: false,
        toggle: true,
      },
      { key: "sponsor_cta_title", label: "Sponsor CTA Title", hasTr: true },
      {
        key: "sponsor_cta_body",
        label: "Sponsor CTA Body",
        hasTr: true,
        multiline: true,
      },
    ],
  },
  {
    id: "actfirst",
    title: "ActFIRST Page",
    settings: [
      { key: "actfirst_tagline", label: "Tagline (split at the comma into two lines)", hasTr: true },
      { key: "actfirst_intro", label: "Intro", hasTr: true, multiline: true },
      { key: "actfirst_explanation", label: "Explanation", hasTr: true, markdown: true },
      { key: "actfirst_vision", label: "Our Vision", hasTr: true, markdown: true },
      { key: "actfirst_mission", label: "Mission & Values", hasTr: true, markdown: true },
      { key: "actfirst_ambassador", label: "How to Be an Ambassador 101 steps (numbered list; include the Google Classroom steps here)", hasTr: true, markdown: true },
      { key: "actfirst_booklet_url", label: "Ambassador 101 Booklet (PDF; empty hides it)", hasTr: false, pdf: true },
      { key: "actfirst_join_url", label: "Ambassador Sign-up Form URL (empty hides the button)", hasTr: false },
      { key: "actfirst_instagram_url", label: "ActFIRST Instagram URL", hasTr: false },
    ],
  },
  {
    id: "contact",
    title: "Contact & Social",
    settings: [
      { key: "contact_email", label: "Contact Email", hasTr: false },
      { key: "instagram_url", label: "Instagram URL", hasTr: false },
      { key: "youtube_url", label: "YouTube URL", hasTr: false },
      { key: "twitter_url", label: "Twitter / X URL", hasTr: false },
    ],
  },
];

export const ALL_KEYS = SECTIONS.flatMap((s) => s.settings.map((d) => d.key));

export type SettingValues = Record<
  string,
  { value_en: string; value_tr: string }
>;
type SavingState = Record<string, boolean>;

function SectionOpener({ onOpen }: { onOpen: (id: string) => void }) {
  const searchParams = useSearchParams();
  const last = useRef<string | null>(null);
  useEffect(() => {
    const id = searchParams.get("open");
    if (!id || id === last.current) return;
    last.current = id;
    onOpen(id);
    setTimeout(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }, [searchParams, onOpen]);
  return null;
}

export default function SettingsClient() {
  const [values, setValues] = useState<SettingValues>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<SavingState>({});
  const [feedback, setFeedback] = useState<
    Record<string, { msg: string; ok: boolean }>
  >({});
  const [open, setOpen] = useState<Record<string, boolean>>(
    Object.fromEntries(SECTIONS.map((s) => [s.id, false])),
  );

  const toggle = (id: string) =>
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  const supabase = createClient();

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key, value_en, value_tr")
      .then(({ data }) => {
        if (data) {
          const map: SettingValues = {};
          data.forEach((r) => {
            map[r.key] = {
              value_en: r.value_en ?? "",
              value_tr: r.value_tr ?? "",
            };
          });
          setValues(map);
        }
        setLoading(false);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOpen = useCallback((id: string) => {
    setOpen((prev) => ({ ...prev, [id]: true }));
  }, []);

  const notify = (key: string, msg: string, ok: boolean) => {
    setFeedback((prev) => ({ ...prev, [key]: { msg, ok } }));
    setTimeout(
      () =>
        setFeedback((prev) => {
          const n = { ...prev };
          delete n[key];
          return n;
        }),
      3000,
    );
  };

  const buildUpsertRow = (key: string, hasTr: boolean) => {
    const row = values[key] ?? { value_en: "", value_tr: "" };
    if (hasTr) {
      return {
        key,
        value_en: row.value_en || null,
        value_tr: row.value_tr || null,
      };
    }
    const v = row.value_en || null;
    return { key, value_en: v, value_tr: v };
  };

  const handleToggleSave = async (key: string, enabled: boolean) => {
    const v = enabled ? "true" : "false";
    setValues((prev) => ({ ...prev, [key]: { value_en: v, value_tr: v } }));
    setSaving((prev) => ({ ...prev, [key]: true }));
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key, value_en: v, value_tr: v }, { onConflict: "key" });
    setSaving((prev) => ({ ...prev, [key]: false }));
    if (error) notify(key, error.message, false);
    else notify(key, "Saved!", true);
  };

  const handleSave = async (key: string, hasTr: boolean) => {
    setSaving((prev) => ({ ...prev, [key]: true }));
    const { error } = await supabase
      .from("site_settings")
      .upsert(buildUpsertRow(key, hasTr), { onConflict: "key" });
    setSaving((prev) => ({ ...prev, [key]: false }));
    if (error) notify(key, error.message, false);
    else notify(key, "Saved!", true);
  };

  const handleSaveAll = async () => {
    const allDefs = SECTIONS.flatMap((s) => s.settings);
    const rows = allDefs.map(({ key, hasTr }) => buildUpsertRow(key, hasTr));
    setSaving(Object.fromEntries(ALL_KEYS.map((k) => [k, true])));
    const { error } = await supabase
      .from("site_settings")
      .upsert(rows, { onConflict: "key" });
    setSaving({});
    if (error) {
      ALL_KEYS.forEach((k) => notify(k, error.message, false));
    } else {
      ALL_KEYS.forEach((k) => notify(k, "Saved!", true));
    }
  };

  const set = (key: string, field: "value_en" | "value_tr", val: string) => {
    setValues((prev) => ({ ...prev, [key]: { ...prev[key], [field]: val } }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div>
      <Suspense fallback={null}>
        <SectionOpener onOpen={handleOpen} />
      </Suspense>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Manage site-wide content and social links.
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
        >
          Save All
        </button>
      </div>

      <div className="space-y-4">
        {SECTIONS.map((section) => (
          <div
            key={section.title}
            id={section.id}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => toggle(section.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
            >
              <h2 className="text-sm font-bold text-gray-800">
                {section.title}
              </h2>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-400 transition-transform duration-200 shrink-0"
                style={{
                  transform: open[section.id]
                    ? "rotate(0deg)"
                    : "rotate(-90deg)",
                }}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {open[section.id] && (
              <div className="px-5 pb-5 space-y-4 border-t border-gray-100">
                <div className="pt-4 space-y-4">
                  {section.settings.map(
                    ({
                      key,
                      label,
                      hasTr,
                      multiline,
                      markdown,
                      toggle: isToggle,
                      pdf,
                    }) => {
                      const isToggleField = isToggle;
                      const val = values[key] ?? { value_en: "", value_tr: "" };
                      const fb = feedback[key];
                      const isSaving = saving[key];
                      const isOn = val.value_en === "true";

                      if (isToggleField) {
                        return (
                          <div
                            key={key}
                            className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between"
                          >
                            <div>
                              <h3 className="text-sm font-semibold text-gray-900">
                                {label}
                              </h3>
                              <p className="text-xs font-mono text-gray-400">
                                {key}
                              </p>
                              {fb && (
                                <span
                                  className={`text-xs font-medium ${fb.ok ? "text-green-600" : "text-red-600"}`}
                                >
                                  {fb.msg}
                                </span>
                              )}
                            </div>
                            <button
                              role="switch"
                              aria-checked={isOn}
                              onClick={() => handleToggleSave(key, !isOn)}
                              disabled={isSaving}
                              className="relative w-11 h-6 rounded-full transition-colors shrink-0 disabled:opacity-50"
                              style={{
                                backgroundColor: isOn ? "#2563EB" : "#D1D5DB",
                              }}
                            >
                              <span
                                className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                                style={{
                                  transform: isOn
                                    ? "translateX(20px)"
                                    : "translateX(0)",
                                }}
                              />
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={key}
                          className="bg-white rounded-xl border border-gray-200 p-5"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h3 className="text-sm font-semibold text-gray-900">
                                {label}
                              </h3>
                              <p className="text-xs font-mono text-gray-400">
                                {key}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              {fb && (
                                <span
                                  className={`text-xs font-medium ${fb.ok ? "text-green-600" : "text-red-600"}`}
                                >
                                  {fb.msg}
                                </span>
                              )}
                              <button
                                onClick={() => handleSave(key, hasTr)}
                                disabled={isSaving}
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold rounded-lg"
                              >
                                {isSaving ? "Saving…" : "Save"}
                              </button>
                            </div>
                          </div>

                          <div
                            className={`grid gap-4 ${hasTr && !markdown ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}
                          >
                            {pdf ? (
                              <PdfUpload
                                value={val.value_en}
                                onChange={(v) => set(key, "value_en", v)}
                                folder="actfirst"
                              />
                            ) : markdown ? (
                              <>
                                <MarkdownEditor
                                  label="English"
                                  value={val.value_en}
                                  onChange={(v) => set(key, "value_en", v)}
                                  rows={4}
                                />
                                <MarkdownEditor
                                  label="Turkish"
                                  value={val.value_tr}
                                  onChange={(v) => set(key, "value_tr", v)}
                                  rows={4}
                                />
                              </>
                            ) : hasTr ? (
                              <>
                                <div>
                                  <label className="block text-xs font-medium text-gray-500 mb-1">
                                    English
                                  </label>
                                  {multiline ? (
                                    <textarea
                                      rows={4}
                                      value={val.value_en}
                                      onChange={(e) =>
                                        set(key, "value_en", e.target.value)
                                      }
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                                    />
                                  ) : (
                                    <input
                                      type="text"
                                      value={val.value_en}
                                      onChange={(e) =>
                                        set(key, "value_en", e.target.value)
                                      }
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  )}
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-gray-500 mb-1">
                                    Turkish
                                  </label>
                                  {multiline ? (
                                    <textarea
                                      rows={4}
                                      value={val.value_tr}
                                      onChange={(e) =>
                                        set(key, "value_tr", e.target.value)
                                      }
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                                    />
                                  ) : (
                                    <input
                                      type="text"
                                      value={val.value_tr}
                                      onChange={(e) =>
                                        set(key, "value_tr", e.target.value)
                                      }
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  )}
                                </div>
                              </>
                            ) : (
                              <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                  Value
                                </label>
                                <input
                                  type="text"
                                  value={val.value_en}
                                  onChange={(e) =>
                                    set(key, "value_en", e.target.value)
                                  }
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
