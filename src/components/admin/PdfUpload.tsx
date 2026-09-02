"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

interface Props {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  className?: string;
}

const BUCKET = "media";
// Supabase rejects anything over this with an opaque 413, so check first and
// say so. ponytail: hard-coded to the Free plan's global cap — raise it here
// if the project moves to a paid plan (Pro allows far more).
const MAX_BYTES = 50 * 1024 * 1024;

export default function PdfUpload({
  value,
  onChange,
  folder = "weeklies",
  className = "",
}: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const fileName = value ? value.split("/").pop() : null;

  const handleFile = async (file: File) => {
    setError("");
    if (file.size > MAX_BYTES) {
      setError(
        `This PDF is ${(file.size / 1048576).toFixed(1)} MB, over the ${MAX_BYTES / 1048576} MB upload limit. Compress it and try again — most page count is fine, it's the image quality that makes PDFs big.`,
      );
      return;
    }
    setUploading(true);
    const supabase = createClient();
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.pdf`;
    const { error: uploadErr } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { upsert: false, contentType: "application/pdf" });
    if (uploadErr) {
      setError(uploadErr.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    onChange(data.publicUrl);
    setUploading(false);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {value && (
        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-red-500 shrink-0"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-red-700 hover:underline truncate flex-1"
          >
            {fileName ?? "View PDF"}
          </a>
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-red-400 hover:text-red-600 shrink-0 text-xs"
            aria-label="Remove PDF"
          >
            ✕
          </button>
        </div>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… or upload →"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="shrink-0 px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors"
        >
          {uploading ? "Uploading…" : "Upload PDF"}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
