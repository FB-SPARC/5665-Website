import React from "react";

// Shared stroke-based icon factory (Lucide style, 24×24 viewBox)
function I(paths: string | string[]) {
  const list = Array.isArray(paths) ? paths : [paths];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20" height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {list.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

export const ICON_MAP: Record<string, React.ReactNode> = {
  // ── Code / Tech ──────────────────────────────────────────────────────────
  github: (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  ),
  code:         I(["m16 18 6-6-6-6", "m8 6-6 6 6 6"]),
  terminal:     I(["m4 17 3-3-3-3", "M12 17h8"]),
  cpu:          I(["M12 2v20", "M2 12h20", "M5 5h14v14H5z", "M9 9h6v6H9z"]),
  settings:     I(["M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"]),
  wrench:       I("M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"),
  layers:       I(["M12 2L2 7l10 5 10-5-10-5z", "M2 17l10 5 10-5", "M2 12l10 5 10-5"]),
  zap:          I("M13 2L3 14h9l-1 8 10-12h-9l1-8z"),
  robot:        I(["M12 2a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3V4a2 2 0 0 1 2-2z", "M9 11h.01", "M15 11h.01", "M9 15h6"]),
  // ── Files / Docs ─────────────────────────────────────────────────────────
  file:         I(["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M16 13H8", "M16 17H8", "M10 9H8"]),
  "file-code":  I(["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "m10 13-2 2 2 2", "m14 17 2-2-2-2"]),
  book:         I(["M4 19.5A2.5 2.5 0 0 1 6.5 17H20", "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"]),
  "book-open":  I(["M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z", "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"]),
  clipboard:    I(["M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2", "M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"]),
  folder:       I("M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"),
  download:     I(["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "M7 10l5 5 5-5", "M12 15V3"]),
  // ── Media ────────────────────────────────────────────────────────────────
  camera:       I(["M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z", "M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"]),
  image:        I(["M5 3H3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2", "M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z", "M21 15l-5-5L5 21"]),
  video:        I(["M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z", "M9.75 15.02V8.98L15.5 12l-5.75 3.02z"]),
  youtube:      I(["M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z", "M9.75 15.02V8.98L15.5 12l-5.75 3.02z"]),
  instagram:    I(["M16 3H8a5 5 0 0 0-5 5v8a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5V8a5 5 0 0 0-5-5z", "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M17.5 6.5h.01"]),
  // ── Links / Web ──────────────────────────────────────────────────────────
  link:         I(["M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71", "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"]),
  "external-link": I(["M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", "M15 3h6v6", "M10 14 21 3"]),
  globe:        I(["M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z", "M2 12h20", "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"]),
  search:       I(["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "m21 21-4.35-4.35"]),
  map:          I(["M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3V7z", "M9 4v13", "M15 7v13"]),
  compass:      I(["M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z", "m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"]),
  // ── Awards / People ──────────────────────────────────────────────────────
  award:        I(["M8.21 13.89L7 23l5-3 5 3-1.21-9.11", "M12 2a7 7 0 1 0 0 14A7 7 0 0 0 12 2z"]),
  star:         I("M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"),
  users:        I(["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M23 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"]),
};

export const ICON_KEYS = Object.keys(ICON_MAP);

/** Strip dangerous content from an SVG string */
function sanitizeSVG(svg: string): string {
  const trimmed = svg.trim();
  if (!trimmed.toLowerCase().startsWith("<svg")) return "";
  return trimmed
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, "")
    .replace(/(?:href|xlink:href|src)\s*=\s*["']?\s*javascript:[^"'\s>]*/gi, "")
    .replace(/(?:href|xlink:href|src)\s*=\s*["']?\s*data:[^"'\s>]*/gi, "");
}

/** Render a stored icon value — named key, raw SVG markup, image URL, or emoji fallback */
export function renderIcon(icon: string, className?: string): React.ReactNode {
  const named = ICON_MAP[icon];
  if (named) {
    return className
      ? React.cloneElement(named as React.ReactElement<{ className?: string }>, { className })
      : named;
  }
  if (icon.trim().startsWith("<svg")) {
    const clean = sanitizeSVG(icon);
    if (!clean) return <span className={className}>□</span>;
    // Render as a data-URL <img> — fully sandboxed (no JS) and sizes correctly
    // inside any CSS container without inline-size hacks.
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clean)}`;
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={dataUrl}
        alt=""
        className={className}
        style={{ width: "20px", height: "20px", objectFit: "contain" }}
      />
    );
  }
  if (icon.startsWith("https://")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={icon} alt="" className={className ?? "w-5 h-5 object-contain"} />;
  }
  return <span className={className}>{icon}</span>;
}
