export type SearchItem = {
  href: string
  label: string
  icon: string
  parent?: string   // if set, rendered as "Parent → Label"
  keywords?: string // extra terms beyond label text
}

export const SEARCH_INDEX: SearchItem[] = [
  // ── Top-level pages ────────────────────────────────────────────────────────
  { href: "/admin/dashboard",  label: "Dashboard",  icon: "⊞" },
  { href: "/admin/countdown",  label: "Countdown",  icon: "⏱", keywords: "timer clock event date" },
  { href: "/admin/sponsors",   label: "Sponsors",   icon: "★", keywords: "logo partner brand category main supporting sponsor" },
  { href: "/admin/team",       label: "Team",       icon: "👥", keywords: "members people staff mentor student" },
  { href: "/admin/projects",   label: "Projects",   icon: "📁", keywords: "build work season" },
  { href: "/admin/robots",     label: "Robots",     icon: "🤖", keywords: "robot specs year build" },
  { href: "/admin/resources",  label: "Resources",  icon: "🔗", keywords: "links docs files technical media external" },
  { href: "/admin/programs",   label: "Programs",   icon: "🚀", keywords: "outreach community activities" },
  { href: "/admin/values",     label: "Values",     icon: "✅", keywords: "about values teamwork trust unity" },
  { href: "/admin/awards",     label: "Awards",     icon: "🏆", keywords: "trophy prize win achievement" },
  { href: "/admin/weeklies",   label: "Weeklies",   icon: "📄", keywords: "weekly update pdf bulletin newsletter" },
  { href: "/admin/magazines",  label: "Magazines",  icon: "📖", keywords: "magazine issue pdf publication" },
  { href: "/admin/books",      label: "Books",      icon: "📚", keywords: "book pdf publication" },
  { href: "/admin/manuals",    label: "Manuals",    icon: "📘", keywords: "manual guide handbook pdf documentation" },
  { href: "/admin/actfirst-projects", label: "ActFIRST Projects", icon: "🌱", keywords: "actfirst act first ambassador project example book video pdf" },
  { href: "/admin/settings",   label: "Settings",   icon: "⚙", keywords: "config site" },
  { href: "/admin/help",       label: "Help",       icon: "?", keywords: "guide docs reference how to" },

  // ── Settings sections ──────────────────────────────────────────────────────
  {
    href: "/admin/settings?open=hero",
    label: "Hero Section",
    icon: "⚙",
    parent: "Settings",
    keywords: "tagline image background banner headline home",
  },
  {
    href: "/admin/settings?open=announcement",
    label: "Announcement Banner",
    icon: "⚙",
    parent: "Settings",
    keywords: "alert notice message banner strip enabled",
  },
  {
    href: "/admin/settings?open=about",
    label: "About / Our Story",
    icon: "⚙",
    parent: "Settings",
    keywords: "about body founded members awards robots graduates count story values enabled",
  },
  {
    href: "/admin/settings?open=sponsor-cta",
    label: "Sponsor CTA",
    icon: "⚙",
    parent: "Settings",
    keywords: "become sponsor call to action cta enabled title body",
  },
  {
    href: "/admin/settings?open=actfirst",
    label: "ActFIRST Page",
    icon: "🌱",
    parent: "Settings",
    keywords: "actfirst act first explanation vision mission values tagline join form ambassador 101 steps how to google classroom booklet instagram",
  },
  {
    href: "/admin/settings?open=contact",
    label: "Contact & Social",
    icon: "⚙",
    parent: "Settings",
    keywords: "email instagram youtube twitter social media url",
  },
]
