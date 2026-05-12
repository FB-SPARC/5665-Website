"use client";

import { useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import type { RenderTask } from "pdfjs-dist";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface Props {
  title: string;
  date: string;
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!pdfUrl) return;

    let cancelled = false;
    let renderTask: RenderTask | null = null;
    const loadingTask = pdfjs.getDocument(pdfUrl);

    loadingTask.promise
      .then((pdf) => {
        if (cancelled) return pdf.destroy();
        return pdf.getPage(1).then((page) => {
          if (cancelled) return;

          const canvas = canvasRef.current;
          if (!canvas) return;

          const containerWidth = containerRef.current?.clientWidth ?? 400;
          const scale = containerWidth / page.getViewport({ scale: 1 }).width;
          const viewport = page.getViewport({ scale });

          canvas.width = viewport.width;
          canvas.height = viewport.height;

          renderTask = page.render({ canvas, viewport });
          return renderTask.promise;
        });
      })
      .then(() => {
        if (!cancelled) setLoaded(true);
      })
      .catch((err: unknown) => {
        // Swallow cancellation — happens on unmount during locale switch
        if (cancelled) return;
        const name = (err as { name?: string })?.name;
        if (name === "RenderingCancelledException") return;
        setError(true);
      });

    return () => {
      cancelled = true;
      renderTask?.cancel();
      // Destroy the loading task to disconnect the worker cleanly
      loadingTask.destroy().catch(() => {});
    };
  }, [pdfUrl]);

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
        style={{ aspectRatio: "1 / 1.414", backgroundColor: "#0e1a30" }}
      >
        {!loaded && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin" />
          </div>
        )}

        {error || !pdfUrl ? (
          <ErrorPlaceholder />
        ) : (
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain"
            style={{ display: loaded ? "block" : "none" }}
          />
        )}

        {/* Hover overlay */}
        {pdfUrl && (
          <div
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            style={{ backgroundColor: "rgba(10,15,30,0.55)" }}
          >
            <span
              className="px-5 py-2 rounded-xl text-sm font-bold"
              style={{ backgroundColor: "#FFCD00", color: "#0e1a30" }}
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
