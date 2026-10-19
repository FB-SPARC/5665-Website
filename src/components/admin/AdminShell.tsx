"use client";

import { useState, useCallback } from "react";
import AdminSidebar, { type AdminPreview } from "./AdminSidebar";

export default function AdminShell({
  children,
  preview,
}: {
  children: React.ReactNode;
  preview?: AdminPreview;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div
      style={{ background: "#f9fafb", color: "#111827" }}
      className="flex h-screen overflow-hidden"
    >
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={close}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — drawer on mobile, static on md+ */}
      <div
        className={`fixed md:relative inset-y-0 left-0 z-30 md:z-auto transition-transform duration-200 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <AdminSidebar onClose={close} preview={preview} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200 shrink-0">
          <button
            onClick={() => setOpen(true)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
            aria-label="Open menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
              S
            </div>
            <span className="text-sm font-semibold text-gray-900">
              SPARC 5665
            </span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8" style={{ color: "#111827" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
