"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

type Stats = {
  sponsorCount: number;
  teamCount: number;
  projectCount: number;
  robotCount: number;
  resourceCount: number;
  programCount: number;
  valueCount: number;
  awardCount: number;
  weeklyCount: number;
  magazineCount: number;
  bookCount: number;
  manualCount: number;
  countdown: { title_en: string; target_date: string } | null;
};

export default function DashboardPage() {
  const [data, setData] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function kindCount(kind: string) {
      const { count } = await supabase
        .from("weeklies")
        .select("*", { count: "exact", head: true })
        .eq("kind", kind);
      return count ?? 0;
    }

    async function getCount(table: string) {
      const { count } = await supabase
        .from(table)
        .select("*", { count: "exact", head: true });
      return count ?? 0;
    }

    Promise.all([
      getCount("sponsors"),
      getCount("team_members"),
      getCount("projects"),
      getCount("robots"),
      getCount("resources"),
      getCount("programs"),
      getCount("about_values"),
      getCount("awards"),
      kindCount("weekly"),
      kindCount("magazines"),
      kindCount("books"),
      kindCount("manuals"),
      supabase
        .from("countdown")
        .select("title_en, target_date")
        .limit(1)
        .maybeSingle()
        .then(({ data }) => data ?? null),
    ]).then(
      ([
        sponsorCount,
        teamCount,
        projectCount,
        robotCount,
        resourceCount,
        programCount,
        valueCount,
        awardCount,
        weeklyCount,
        magazineCount,
        bookCount,
        manualCount,
        countdown,
      ]) => {
        setData({
          sponsorCount,
          teamCount,
          projectCount,
          robotCount,
          resourceCount,
          programCount,
          valueCount,
          awardCount,
          weeklyCount,
          magazineCount,
          bookCount,
          manualCount,
          countdown,
        });
        setLoading(false);
      },
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stats = data
    ? [
        {
          href: "/admin/sponsors",
          label: "Sponsors",
          count: data.sponsorCount,
          icon: "★",
          accent: "#f59e0b",
        },
        {
          href: "/admin/team",
          label: "Team Members",
          count: data.teamCount,
          icon: "👥",
          accent: "#10b981",
        },
        {
          href: "/admin/projects",
          label: "Projects",
          count: data.projectCount,
          icon: "📁",
          accent: "#3b82f6",
        },
        {
          href: "/admin/robots",
          label: "Robots",
          count: data.robotCount,
          icon: "🤖",
          accent: "#f97316",
        },
        {
          href: "/admin/awards",
          label: "Awards",
          count: data.awardCount,
          icon: "🏆",
          accent: "#eab308",
        },
        {
          href: "/admin/resources",
          label: "Resources",
          count: data.resourceCount,
          icon: "🔗",
          accent: "#8b5cf6",
        },
        {
          href: "/admin/programs",
          label: "Programs",
          count: data.programCount,
          icon: "🚀",
          accent: "#06b6d4",
        },
        {
          href: "/admin/values",
          label: "Values",
          count: data.valueCount,
          icon: "✅",
          accent: "#22c55e",
        },
        {
          href: "/admin/weeklies",
          label: "Weeklies",
          count: data.weeklyCount,
          icon: "📰",
          accent: "#64748b",
        },
        {
          href: "/admin/magazines",
          label: "Magazines",
          count: data.magazineCount,
          icon: "📖",
          accent: "#ec4899",
        },
        {
          href: "/admin/books",
          label: "Books",
          count: data.bookCount,
          icon: "📚",
          accent: "#14b8a6",
        },
        {
          href: "/admin/manuals",
          label: "Manuals",
          count: data.manualCount,
          icon: "📘",
          accent: "#6366f1",
        },
      ]
    : [];

  const quickLinks = [
    { href: "/admin/countdown", label: "Countdown", icon: "⏱" },
    { href: "/admin/sponsors", label: "Sponsors", icon: "★" },
    { href: "/admin/team", label: "Team", icon: "👥" },
    { href: "/admin/projects", label: "Projects", icon: "📁" },
    { href: "/admin/robots", label: "Robots", icon: "🤖" },
    { href: "/admin/awards", label: "Awards", icon: "🏆" },
    { href: "/admin/resources", label: "Resources", icon: "🔗" },
    { href: "/admin/programs", label: "Programs", icon: "🚀" },
    { href: "/admin/values", label: "Values", icon: "✅" },
    { href: "/admin/weeklies", label: "Weeklies", icon: "📰" },
    { href: "/admin/magazines", label: "Magazines", icon: "📖" },
    { href: "/admin/books", label: "Books", icon: "📚" },
    { href: "/admin/manuals", label: "Manuals", icon: "📘" },
    { href: "/admin/settings", label: "Settings", icon: "⚙" },
  ];

  const countdownDate = data?.countdown?.target_date
    ? new Date(data.countdown.target_date)
    : null;
  const countdownActive = countdownDate ? countdownDate > new Date() : false;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Overview of all site content.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <span className="hidden sm:inline">View Site</span>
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
            <path d="M7 17 17 7M7 7h10v10" />
          </svg>
        </a>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64 text-gray-500 text-sm">
          Loading…
        </div>
      ) : (
        <>
          {/* Countdown status */}
          <Link
            href="/admin/countdown"
            className="flex items-center justify-between gap-4 bg-white rounded-xl border border-gray-200 px-5 py-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">⏱</span>
              <div>
                <p className="text-sm font-semibold text-gray-900">Countdown</p>
                <p className="text-xs text-gray-400">
                  {data?.countdown
                    ? data.countdown.title_en || "Untitled"
                    : "No countdown set"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {data?.countdown && (
                <span className="hidden sm:inline text-xs font-mono text-gray-400">
                  {countdownDate?.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  countdownActive
                    ? "bg-green-100 text-green-700"
                    : data?.countdown
                      ? "bg-gray-100 text-gray-500"
                      : "bg-gray-50 text-gray-400"
                }`}
              >
                {countdownActive
                  ? "Active"
                  : data?.countdown
                    ? "Expired"
                    : "Not set"}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-400"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </div>
          </Link>

          {/* Content stats */}
          <div>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Content
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
              {stats.map(({ href, label, count, icon, accent }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex flex-col gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:shadow-sm transition-shadow group"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
                    style={{ backgroundColor: `${accent}18` }}
                  >
                    {icon}
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 tabular-nums leading-none mb-1">
                      {count}
                    </p>
                    <p className="text-xs text-gray-500">{label}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {quickLinks.map(({ href, label, icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-blue-50 hover:text-blue-700 text-gray-700 text-sm font-medium rounded-lg border border-gray-200 transition-colors"
                >
                  <span className="text-base">{icon}</span>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
