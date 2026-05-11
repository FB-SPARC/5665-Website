import { createPublicClient } from "@/lib/supabase-public";
import Link from "next/link";

async function getCount(
  supabase: ReturnType<typeof createPublicClient>,
  table: string,
) {
  const { count } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });
  return count ?? 0;
}

const sections = [
  {
    href: "/admin/countdown",
    label: "Countdown",
    key: "countdown",
    icon: "⏱",
    color: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    href: "/admin/sponsors",
    label: "Sponsors",
    key: "sponsors",
    icon: "★",
    color: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },
  {
    href: "/admin/team",
    label: "Team Members",
    key: "team_members",
    icon: "👥",
    color: "bg-green-50 text-green-700 border-green-200",
  },
  {
    href: "/admin/projects",
    label: "Projects",
    key: "projects",
    icon: "📁",
    color: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    href: "/admin/robots",
    label: "Robots",
    key: "robots",
    icon: "🤖",
    color: "bg-orange-50 text-orange-700 border-orange-200",
  },
];

export default async function DashboardPage() {
  const supabase = createPublicClient();

  const counts = await Promise.all(
    sections.map(async (s) => {
      const c = await getCount(
        supabase,
        s.key === "countdown" ? "countdown" : s.key,
      );
      return { ...s, count: c };
    }),
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome back. Here&apos;s an overview of your site content.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {counts.map(({ href, label, icon, color, count }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col gap-2 p-5 rounded-xl border bg-white hover:shadow-md transition-shadow`}
          >
            <div
              className={`w-10 h-10 rounded-lg border flex items-center justify-center text-lg ${color}`}
            >
              {icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{count}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </Link>
        ))}
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {sections.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-blue-50 hover:text-blue-700 text-gray-700 text-sm font-medium rounded-lg border border-gray-200 transition-colors"
            >
              <span>{icon}</span>
              {label}
            </Link>
          ))}
          <Link
            href="/admin/settings"
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-blue-50 hover:text-blue-700 text-gray-700 text-sm font-medium rounded-lg border border-gray-200 transition-colors"
          >
            <span>⚙</span>
            Settings
          </Link>
        </div>
      </div>
    </div>
  );
}
