"use client";

import { Component, useState, useRef, useEffect } from "react";
import type { ReactNode } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

// Catches synchronous errors thrown by PDF.js when the component unmounts
// mid-render (e.g. locale switch). Without this, the crash propagates up and
// kills the whole page.
class PdfErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface Props {
  title: string;
  date: string; // already formatted for display
  pdfUrl: string | null;
  openLabel: string;
}

function ErrorPlaceholder() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="rgba(239,68,68,0.6)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
      <span className="text-xs" style={{ color: "#6B7280" }}>
        Preview unavailable
      </span>
    </div>
  );
}

export default function WeeklyCard({ title, date, pdfUrl, openLabel }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(400);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  // Measure card width on mount + resize
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <a
      href={pdfUrl ?? undefined}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
      style={{
        backgroundColor: "#1b2d4a",
        border: "1px solid rgba(255,205,0,0.12)",
        textDecoration: "none",
      }}
    >
      {/* PDF preview area */}
      <div
        ref={containerRef}
        className="relative overflow-hidden"
        style={{
          aspectRatio: "1 / 1.414", // A4 ratio
          backgroundColor: "#0e1a30",
        }}
      >
        {!loaded && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin" />
          </div>
        )}

        {error || !pdfUrl ? (
          <ErrorPlaceholder />
        ) : (
          <PdfErrorBoundary fallback={<ErrorPlaceholder />}>
            <Document
              file={pdfUrl}
              onLoadSuccess={() => setLoaded(true)}
              onLoadError={() => setError(true)}
              loading={null}
              error={null}
            >
              <Page
                pageNumber={1}
                width={width || 400}
                renderAnnotationLayer={false}
                renderTextLayer={false}
                onRenderSuccess={() => setLoaded(true)}
                onRenderError={() => setError(true)}
              />
            </Document>
          </PdfErrorBoundary>
        )}

        {/* Hover overlay */}
        {pdfUrl && (
          <div
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            style={{ backgroundColor: "rgba(10,15,30,0.55)" }}
          >
            <span
              className="px-5 py-2 rounded-xl text-sm font-bold"
              style={{
                backgroundColor: "#FFCD00",
                color: "#0e1a30",
              }}
            >
              {openLabel}
            </span>
          </div>
        )}
      </div>

      {/* Meta */}
      <div className="px-4 py-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{title}</p>
          <p className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>
            {date}
          </p>
        </div>
        {pdfUrl && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFCD00"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 mt-0.5 opacity-50 group-hover:opacity-100 transition-opacity"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        )}
      </div>
    </a>
  );
}
