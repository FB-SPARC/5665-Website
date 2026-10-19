import Link from "next/link";

const SECTIONS = [
  {
    id: "dashboard",
    icon: "⊞",
    label: "Dashboard",
    href: "/admin/dashboard",
    description:
      "The landing page of the admin panel. Shows a live count of items in every section and the current countdown status. Click any tile to jump straight to that section.",
  },
  {
    id: "countdown",
    icon: "⏱",
    label: "Countdown",
    href: "/admin/countdown",
    description:
      "An optional countdown widget shown on the home page. Set a title (EN + TR) and a target date/time. The widget hides itself automatically once the date passes, so you never need to manually disable it.",
  },
  {
    id: "sponsors",
    icon: "★",
    label: "Sponsors",
    href: "/admin/sponsors",
    description:
      "Sponsors appear on the home page and the Sponsors page in two categories: Main Sponsor and Supporting Sponsors. Main sponsors appear first with larger logos; supporting sponsors appear below with smaller logos. Each sponsor has a name, logo, optional website, and category. Drag to reorder within each category. Inactive sponsors are hidden from the public site but kept in the database.",
  },
  {
    id: "team",
    icon: "👥",
    label: "Team",
    href: "/admin/team",
    description:
      "Team members shown on the Team page, split into Mentors, Management Team and Students. Pick the group from the Group dropdown when adding or editing a member. Each member has a name, role, optional photo, and optional short bio (EN + TR). Drag to reorder within each group independently.",
  },
  {
    id: "projects",
    icon: "📁",
    label: "Projects",
    href: "/admin/projects",
    description:
      "Projects displayed on the Projects page. Each project has a title (EN + TR), description (EN + TR), cover image, and an optional external link. Drag to reorder.",
  },
  {
    id: "robots",
    icon: "🤖",
    label: "Robots",
    href: "/admin/robots",
    description:
      "Robot entries shown on the Robots page. Each robot has a name, season year, description (EN + TR), and an image. Drag to reorder.",
  },
  {
    id: "awards",
    icon: "🏆",
    label: "Awards",
    href: "/admin/awards",
    description:
      "Awards displayed on the Awards page timeline. Each award has a title (EN + TR), event name, date, and an optional description. Toggle \"Show on Home\" to surface up to 6 awards on the home page in a custom order. The award streak callout (rank + description) at the top of this page also controls the streak banner on the public Awards page and the stat shown in the home stats bar.",
  },
  {
    id: "resources",
    icon: "🔗",
    label: "Resources",
    href: "/admin/resources",
    description:
      "External links shown on the Resources page — technical documents, guides, CAD files, and anything else worth sharing. Each resource has a title (EN + TR), URL, and optional description. Drag to reorder.",
  },
  {
    id: "programs",
    icon: "🚀",
    label: "Programs",
    href: "/admin/programs",
    description:
      "Community outreach and educational programs shown on the Programs page. Each program has a title (EN + TR), description (EN + TR), and an optional image. Drag to reorder.",
  },
  {
    id: "values",
    icon: "✅",
    label: "Values",
    href: "/admin/values",
    description:
      "Core team values shown on the About page. Each value has a short title (EN + TR) and a description (EN + TR). Drag to reorder.",
  },
  {
    id: "weeklies",
    icon: "📰",
    label: "Weeklies",
    href: "/admin/weeklies",
    description:
      "Weekly newspaper editions shown on the Weekly page as large PDF-preview cards. Each edition has a title (EN + TR), publication date, and a PDF upload. Upload the PDF using the file picker — it's stored in Supabase Storage and a preview of the first page is rendered automatically on the public site. Drag to reorder.",
  },
  {
    id: "publications",
    icon: "📚",
    label: "Magazines, Books & Manuals",
    href: "/admin/magazines",
    description:
      "Three more PDF-card sections that work exactly like Weeklies — same fields, same upload, same drag-to-reorder — shown on the public Magazines, Books and Manuals pages. They share one table behind the scenes, so each admin page only ever shows its own section.",
  },
  {
    id: "settings",
    icon: "⚙",
    label: "Settings",
    href: "/admin/settings",
    description:
      "Site-wide configuration organised into collapsible panels: Hero (tagline, background image), Announcement Banner (optional site-wide alert strip), About / Our Story (stat counts, body text), Sponsor CTA (call-to-action block), Contact & Social (email, Instagram, YouTube, etc.), and stat fields for the home stats bar (members, robots, awards, award streak rank).",
  },
];

const FEATURES = [
  {
    icon: "⠿",
    title: "Drag to reorder",
    body: "Every table has a drag handle (≡) on the far left of each row. Grab it and drag the row up or down to change its display order on the public site. The new order saves automatically — no Save button needed.",
  },
  {
    icon: "☑",
    title: "Select mode",
    body: 'Click "Select" in the top-right of any section to enter multi-select. Tick individual rows or use "Select all (N)" to check everything at once. A toolbar appears with Activate, Deactivate, and Delete actions that apply to all selected items in one go. Click "Done" or "Clear" to exit.',
  },
  {
    icon: "◉",
    title: "Active / Inactive",
    body: 'Every item has an Active toggle. Inactive items are hidden from the public site but kept in the database — useful for drafts, seasonal content, or anything you want to temporarily unpublish without losing the data. Click the pill badge in the table row to toggle, or use Select mode to bulk-activate or deactivate.',
  },
  {
    icon: "🌐",
    title: "Bilingual fields (EN / TR)",
    body: "Most text fields have two variants — English and Turkish. Always fill in both so the site reads correctly when visitors switch languages. The site serves the right language automatically based on the URL locale (/en/… or /tr/…).",
  },
  {
    icon: "🖼",
    title: "Image & PDF upload",
    body: "Fields labelled with an upload button store files in Supabase Storage. Click the button, pick a file, and the URL is filled in automatically once the upload finishes. Images are stored under /media/[folder]/ and PDFs under /media/[section]/. You can also paste a direct URL into the text field if you prefer to host files elsewhere.",
  },
  {
    icon: "🚀",
    title: "Publish Changes",
    body: "Saving content in the admin does not instantly update the public site — the site uses a cache for speed. After you finish editing, click Publish Changes in the bottom-left of the sidebar to clear that cache. Your changes will appear live within seconds. If you forget, the cache clears on its own within a few hours.",
  },
];

export default function HelpPage() {
  return (
    <div className="max-w-3xl space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Help</h1>
        <p className="text-gray-500 text-sm mt-1">
          A quick reference for everything in the admin panel.
        </p>
      </div>

      {/* Common features */}
      <section>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Common Features
        </h2>
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {FEATURES.map((f) => (
            <div key={f.title} className="px-5 py-4 flex gap-4">
              <span className="text-xl shrink-0 mt-0.5">{f.icon}</span>
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-0.5">
                  {f.title}
                </p>
                <p className="text-sm text-gray-500 leading-relaxed">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Per-section reference */}
      <section>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Sections
        </h2>
        <div className="space-y-3">
          {SECTIONS.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex gap-4"
            >
              <span className="text-xl shrink-0 mt-0.5">{s.icon}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-semibold text-gray-900">
                    {s.label}
                  </p>
                  <Link
                    href={s.href}
                    className="text-xs text-blue-600 hover:underline shrink-0"
                  >
                    Open →
                  </Link>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed">
                  {s.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
