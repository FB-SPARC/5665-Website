"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { SiteSetting } from "@/types";

// hasTr=true  → two inputs (EN + TR columns)
// hasTr=false → one input (saved to both value_en and value_tr)
// multiline   → textarea
// toggle      → on/off switch stored as "true"/"false"
type SettingDef = {
  key: string;
  label: string;
  hasTr: boolean;
  multiline?: boolean;
  toggle?: boolean;
};

type Section = {
  title: string;
  settings: SettingDef[];
};

const SECTIONS: Section[] = [
  {
    title: "Hero Section",
    settings: [
      { key: "hero_tagline_en", label: "Hero Tagline (English)", hasTr: false },
      { key: "hero_tagline_tr", label: "Hero Tagline (Turkish)", hasTr: false },
      { key: "hero_image_url", label: "Hero Background Image URL", hasTr: false },
    ],
  },
  {
    title: "Announcement Banner",
    settings: [
      { key: "announcement_enabled", label: "Show Announcement Banner", hasTr: false, toggle: true },
      { key: "announcement_text", label: "Announcement Text", hasTr: true },
    ],
  },
  {
    title: "About / Our Story",
    settings: [
      { key: "about_title", label: "About Title", hasTr: true },
      { key: "about_body", label: "About Body", hasTr: true, multiline: true },
      { key: "about_founded", label: "Founded Year", hasTr: false },
      { key: "about_member_count", label: "Member Count", hasTr: false },
      { key: "about_award_count", label: "Award Count", hasTr: false },
      { key: "about_robot_count", label: "Robot Count", hasTr: false },
      { key: "about_graduate_count", label: "Graduate Count", hasTr: false },
    ],
  },
  {
    title: "Sponsor CTA",
    settings: [
      { key: "sponsor_cta_enabled", label: "Show Sponsor CTA Section", hasTr: false, toggle: true },
      { key: "sponsor_cta_title", label: "Sponsor CTA Title", hasTr: true },
      { key: "sponsor_cta_body", label: "Sponsor CTA Body", hasTr: true, multiline: true },
    ],
  },
  {
    title: "Contact & Social",
    settings: [
      { key: "contact_email", label: "Contact Email", hasTr: false },
      { key: "instagram_url", label: "Instagram URL", hasTr: false },
      { key: "youtube_url", label: "YouTube URL", hasTr: false },
      { key: "twitter_url", label: "Twitter / X URL", hasTr: false },
    ],
  },
];

const ALL_KEYS = SECTIONS.flatMap((s) => s.settings.map((d) => d.key));

type SettingValues = Record<string, { value_en: string; value_tr: string }>;
type SavingState = Record<string, boolean>;

export default function SettingsAdminPage() {
  const [values, setValues] = useState<SettingValues>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<SavingState>({});
  const [feedback, setFeedback] = useState<
    Record<string, { msg: string; ok: boolean }>
  >({});

  const supabase = createClient();

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value_en, value_tr")
      .in("key", ALL_KEYS);
    if (error) {
      console.error(error);
    } else {
      const map: SettingValues = {};
      ALL_KEYS.forEach((key) => {
        const row = (data as SiteSetting[]).find((r) => r.key === key);
        map[key] = {
          value_en: row?.value_en ?? "",
          value_tr: row?.value_tr ?? "",
        };
      });
      setValues(map);
    }
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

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

  // For single-value (hasTr=false) fields, mirror value_en → value_tr on save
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
        Loading settings…
      </div>
    );
  }

  return (
    <div>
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

      <div className="space-y-10">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <h2 className="text-base font-bold text-gray-700 mb-3 pb-2 border-b border-gray-200">
              {section.title}
            </h2>
            <div className="space-y-4">
              {section.settings.map(({ key, label, hasTr, multiline, toggle }) => {
                const val = values[key] ?? { value_en: "", value_tr: "" };
                const fb = feedback[key];
                const isSaving = saving[key];
                const isOn = val.value_en === "true";

                if (toggle) {
                  return (
                    <div
                      key={key}
                      className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">{label}</h3>
                        <p className="text-xs font-mono text-gray-400">{key}</p>
                        {fb && (
                          <span className={`text-xs font-medium ${fb.ok ? "text-green-600" : "text-red-600"}`}>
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
                        style={{ backgroundColor: isOn ? "#2563EB" : "#D1D5DB" }}
                      >
                        <span
                          className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                          style={{ transform: isOn ? "translateX(20px)" : "translateX(0)" }}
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
                        <p className="text-xs font-mono text-gray-400">{key}</p>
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
                      className={`grid gap-4 ${hasTr ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}
                    >
                      {hasTr ? (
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
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
