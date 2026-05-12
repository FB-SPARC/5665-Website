"use client";

import { ICON_MAP, ICON_KEYS, renderIcon } from "@/lib/resource-icons";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

function label(icon: string) {
  if (ICON_MAP[icon]) return icon;
  if (icon.trimStart().startsWith("<svg")) return "Custom SVG";
  if (icon.startsWith("http")) return "Image URL";
  return icon;
}

export default function IconPicker({ value, onChange }: Props) {
  const isSvgPaste = value.trimStart().startsWith("<svg");
  const isUrl = value.startsWith("http");
  const isNamed = !!ICON_MAP[value];
  const isEmoji = !isNamed && !isSvgPaste && !isUrl;

  return (
    <div>
      {/* Preview */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50 border-2 border-blue-500 text-blue-600 shrink-0">
          {renderIcon(value)}
        </div>
        <span className="text-xs text-gray-400">{label(value)}</span>
      </div>

      {/* Named SVG grid */}
      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 mb-2">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">SVG Icons</p>
        <div className="flex flex-wrap gap-1.5">
          {ICON_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              title={key}
              onClick={() => onChange(key)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                value === key
                  ? "bg-blue-600 text-white ring-2 ring-blue-600 ring-offset-1"
                  : "bg-white hover:bg-blue-50 text-gray-600 border border-gray-200"
              }`}
            >
              {renderIcon(key)}
            </button>
          ))}
        </div>
      </div>

      {/* Image URL */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs text-gray-500 shrink-0">Or image URL:</span>
        <input
          type="url"
          value={isUrl ? value : ""}
          onChange={(e) => { if (e.target.value) onChange(e.target.value); }}
          className="flex-1 px-2 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="https://…/icon.svg"
        />
      </div>

      {/* Raw SVG paste */}
      <div className="mb-2">
        <span className="text-xs text-gray-500 block mb-1">Or paste SVG markup:</span>
        <textarea
          rows={3}
          value={isSvgPaste ? value : ""}
          onChange={(e) => { const v = e.target.value.trim(); onChange(v || "🔗"); }}
          className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          placeholder={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">…</svg>'}
          spellCheck={false}
        />
      </div>

      {/* Emoji */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500 shrink-0">Or emoji:</span>
        <input
          type="text"
          value={isEmoji ? value : ""}
          onChange={(e) => { if (e.target.value) onChange(e.target.value); }}
          className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="🔗"
          maxLength={4}
        />
      </div>
    </div>
  );
}
