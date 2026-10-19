"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { useCallback, useEffect, useState } from "react";
import { SEARCH_INDEX } from "@/lib/admin-search";

// Top-level nav links only (no sub-items) for the default list
const navLinks = SEARCH_INDEX.filter((item) => !item.parent);

export type AdminPreview = { awardsHref: string; publicHref: string };

export default function AdminSidebar({ onClose, preview }: { onClose?: () => void; preview?: AdminPreview }) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [query, setQuery] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<"ok" | "error" | null>(
    null,
  );
  const [showPublishTip, setShowPublishTip] = useState(false);

  const handlePublish = useCallback(async () => {
    setPublishing(true);
    setPublishResult(null);
    try {
      const res = await fetch("/api/revalidate", { method: "POST" });
      setPublishResult(res.ok ? "ok" : "error");
    } catch {
      setPublishResult("error");
    } finally {
      setPublishing(false);
      setTimeout(() => setPublishResult(null), 3000);
    }
  }, []);

  useEffect(() => {
    if (preview) return;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setEmail(session?.user.email ?? "");
    });
  }, [preview]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  const q = query.trim().toLowerCase();
  const filtered = q
    ? SEARCH_INDEX.filter(
        ({ label, parent, keywords }) =>
          label.toLowerCase().includes(q) ||
          parent?.toLowerCase().includes(q) ||
          keywords?.toLowerCase().includes(q),
      )
    : navLinks;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo / Title */}
      <div className="px-6 py-5 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
            S
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 leading-tight">
              SPARC 5665
            </p>
            <p className="text-xs text-gray-500">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 pt-3 pb-1">
        <div className="relative">
          <svg
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white placeholder-gray-400"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="px-3 py-4 text-xs text-gray-400 text-center">
            No results
          </p>
        ) : (
          filtered.map(({ href, label, icon, parent }) => {
            const isActive = preview
              ? href === "/admin/awards"
              : !parent && (pathname === href || pathname.startsWith(href + "/"));
            if (preview && href !== "/admin/awards") {
              return <span key={href} aria-disabled="true" title="Only Awards is available in this demo" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-400">
                <span className="text-base shrink-0">{icon}</span>
                <span className="truncate">{parent ? `${parent} → ${label}` : label}</span>
              </span>;
            }
            return (
              <Link
                key={href}
                href={preview?.awardsHref ?? href}
                onClick={() => { setQuery(""); onClose?.(); }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <span className="text-base shrink-0">{icon}</span>
                <span className="flex flex-col min-w-0">
                  {parent && (
                    <span className="text-[10px] font-normal text-gray-400 leading-none mb-0.5">
                      {parent}
                    </span>
                  )}
                  <span className="truncate">{label}</span>
                </span>
              </Link>
            );
          })
        )}
      </nav>

      {preview ? <div className="px-4 py-4 border-t border-gray-200 space-y-3">
        <p className="text-xs font-semibold text-gray-700">Awards demo</p>
        <p className="text-xs leading-relaxed text-gray-500">Changes are saved in this browser. Only Awards is available in this preview.</p>
        <Link href={preview.publicHref} className="block w-full px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg">View public preview ↗</Link>
      </div> : <>
      {/* User + Sign Out */}
      <div className="px-4 py-4 border-t border-gray-200 space-y-2">
        <div className="flex items-center gap-1">
          <button
            onClick={handlePublish}
            disabled={publishing}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border transition-colors disabled:opacity-60 ${
              publishResult === "ok"
                ? "bg-green-50 border-green-200 text-green-700"
                : publishResult === "error"
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {publishing ? (
              <>
                <svg
                  className="animate-spin"
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Publishing…
              </>
            ) : publishResult === "ok" ? (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                Published!
              </>
            ) : publishResult === "error" ? (
              "Failed — retry?"
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
                Publish Changes
              </>
            )}
          </button>

          {/* Info tooltip */}
          <div
            className="relative shrink-0"
            onMouseEnter={() => setShowPublishTip(true)}
            onMouseLeave={() => setShowPublishTip(false)}
          >
            <button
              tabIndex={-1}
              className="w-7 h-[34px] flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors text-xs font-bold"
            >
              ?
            </button>
            {showPublishTip && (
              <div className="absolute bottom-full right-0 mb-2 w-60 bg-gray-900 text-white text-xs rounded-xl p-3.5 shadow-xl z-50 pointer-events-none leading-relaxed">
                <p className="font-semibold mb-1">Publish Changes</p>
                <p className="text-gray-300">
                  Clears the site cache so your latest edits appear on the
                  public site. Run this after saving any content — nothing goes
                  live until you publish.
                </p>
                {/* Caret */}
                <div className="absolute top-full right-3 border-4 border-transparent border-t-gray-900" />
              </div>
            )}
          </div>
        </div>
        <p className="text-xs text-gray-500 truncate">{email}</p>
        <button
          onClick={handleSignOut}
          className="w-full px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors text-left"
        >
          Sign Out
        </button>
      </div>
      </>}
    </aside>
  );
}
