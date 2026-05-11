"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { SiteSetting } from "@/types";

const SETTING_KEYS = [
  { key: "hero_tagline_en", label: "Hero Tagline (EN)", hasTr: false },
  { key: "hero_tagline_tr", label: "Hero Tagline (TR)", hasTr: false },
  { key: "about_title", label: "About Title", hasTr: true },
  { key: "about_body", label: "About Body", hasTr: true, multiline: true },
  { key: "contact_email", label: "Contact Email", hasTr: false },
  { key: "instagram_url", label: "Instagram URL", hasTr: false },
  { key: "youtube_url", label: "YouTube URL", hasTr: false },
  { key: "twitter_url", label: "Twitter/X URL", hasTr: false },
];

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
      .in(
        "key",
        SETTING_KEYS.map((s) => s.key),
      );
    if (error) {
      console.error(error);
    } else {
      const map: SettingValues = {};
      SETTING_KEYS.forEach(({ key }) => {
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
    /* eslint-disable react-hooks/set-state-in-effect */
    fetchSettings();
    /* eslint-enable react-hooks/set-state-in-effect */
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

  const handleSave = async (key: string) => {
    setSaving((prev) => ({ ...prev, [key]: true }));
    const row = values[key];

    // Upsert the row
    const { error } = await supabase
      .from("site_settings")
      .upsert(
        { key, value_en: row.value_en || null, value_tr: row.value_tr || null },
        { onConflict: "key" },
      );

    setSaving((prev) => ({ ...prev, [key]: false }));

    if (error) notify(key, error.message, false);
    else notify(key, "Saved!", true);
  };

  const handleSaveAll = async () => {
    const keys = SETTING_KEYS.map((s) => s.key);
    const rows = keys.map((key) => ({
      key,
      value_en: values[key]?.value_en || null,
      value_tr: values[key]?.value_tr || null,
    }));

    setSaving(Object.fromEntries(keys.map((k) => [k, true])));

    const { error } = await supabase
      .from("site_settings")
      .upsert(rows, { onConflict: "key" });

    setSaving({});

    if (error) {
      keys.forEach((k) => notify(k, error.message, false));
    } else {
      keys.forEach((k) => notify(k, "Saved!", true));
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

      <div className="space-y-4">
        {SETTING_KEYS.map(({ key, label, hasTr, multiline }) => {
          const val = values[key] ?? { value_en: "", value_tr: "" };
          const fb = feedback[key];
          const isSaving = saving[key];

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
                    onClick={() => handleSave(key)}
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
                          onChange={(e) => set(key, "value_en", e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          value={val.value_en}
                          onChange={(e) => set(key, "value_en", e.target.value)}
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
                          onChange={(e) => set(key, "value_tr", e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          value={val.value_tr}
                          onChange={(e) => set(key, "value_tr", e.target.value)}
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
                      onChange={(e) => set(key, "value_en", e.target.value)}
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
  );
}
