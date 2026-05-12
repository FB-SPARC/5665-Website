"use client";

import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

type Props = {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
};

export default function MarkdownEditor({
  label,
  value,
  onChange,
  rows = 8,
}: Props) {
  return (
    <div data-color-mode="light">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <MDEditor
        value={value}
        onChange={(v) => onChange(v ?? "")}
        height={rows * 24}
        preview="live"
      />
    </div>
  );
}
