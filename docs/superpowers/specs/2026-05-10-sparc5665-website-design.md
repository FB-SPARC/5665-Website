# SPARC 5665 Website — Design Spec

Date: 2026-05-10  
Team: Fenerbahçe Sönmez SPARC Robotics 5665

---

## Overview

A new public website for FRC Team 5665, built with Next.js 16 App Router and Tailwind CSS. Features a bilingual (Turkish/English) public site with parallax animations, a DB-driven optional countdown widget, and a full admin panel for content management.

---

## Tech Stack

| Layer           | Choice                              |
| --------------- | ----------------------------------- |
| Framework       | Next.js 16 App Router               |
| Styling         | Tailwind CSS                        |
| Animations      | Framer Motion                       |
| Database + Auth | Supabase (Postgres + Supabase Auth) |
| i18n            | next-intl                           |
| Hosting         | Vercel                              |

---

## Architecture

```
/
├── src/
│   ├── app/
│   │   ├── [locale]/              # en | tr
│   │   │   ├── page.tsx           # Home
│   │   │   ├── about/page.tsx
│   │   │   ├── team/page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── robots/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [year]/page.tsx
│   │   │   ├── sponsors/page.tsx
│   │   │   └── contact/page.tsx
│   │   ├── admin/
│   │   │   ├── login/page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── countdown/page.tsx
│   │   │   ├── sponsors/page.tsx
│   │   │   ├── team/page.tsx
│   │   │   ├── projects/page.tsx
│   │   │   ├── robots/page.tsx
│   │   │   └── settings/page.tsx
│   │   └── api/
│   │       └── revalidate/route.ts
│   ├── components/
│   │   ├── public/                # Public-facing UI components
│   │   └── admin/                 # Admin panel UI components
│   ├── lib/
│   │   ├── supabase.ts            # Supabase client
│   │   └── auth.ts                # Auth helpers
│   └── middleware.ts              # next-intl locale routing
├── messages/
│   ├── en.json                    # English static strings
│   └── tr.json                    # Turkish static strings
└── supabase/
    └── migrations/                # SQL migration files
```

---

## Routing & i18n

- Supported locales: `en`, `tr`
- Default locale: `en`
- Locale detection: `next-intl` middleware reads `Accept-Language` header on first visit. If browser language is Turkish → redirect to `/tr`. Otherwise → `/en`.
- URL structure: `sparc5665.com/en/about` and `sparc5665.com/tr/about`
- Language toggle in nav switches locale and preserves current path
- `hreflang` meta tags on every public page for SEO
- All DB content has `_en` / `_tr` columns; admin fills both; public site reads based on URL locale
- Static strings (nav labels, buttons, form text) live in `/messages/en.json` and `/messages/tr.json`

---

## Visual Design

### Color Palette

- Background: `#0A0F1E` (deep navy)
- Surface/cards: `#111827`
- Primary accent: `#FFCD00` (Fenerbahçe yellow)
- Secondary accent: `#003399`
- Text primary: `#FFFFFF`
- Text muted: `#9CA3AF`

### Typography

- Display: Bold, large — team name and hero headings
- Body: Clean sans-serif, high contrast on dark background

### Public Site Aesthetic

- Dark background throughout
- Yellow accents on CTAs, borders, highlights
- Framer Motion scroll-triggered animations on all pages
- Heavy parallax effects on Home page specifically
- Consistent section structure: full-width header → content → transition to next section

### Admin Panel Aesthetic

- Light mode, minimal, functional
- Not themed like the public site — clarity over aesthetics
- Simple forms, data tables, toggle switches, image upload fields

---

## Pages

### Home (`/[locale]`)

Sections in order:

1. **Sticky nav** — logo left, page links center, TR/EN toggle right
2. **Hero** — full-viewport parallax background (robot/team photo from sparc5665.com), team name + tagline, animated entrance, scroll indicator arrow
3. **Countdown widget** — renders only when admin has set an active countdown; completely absent from DOM otherwise. Shows title (bilingual) + live countdown timer to `target_date`.
4. **Stats bar** — `26 awards · 19 robots · 100+ graduates · 94 members` — numbers animate (count up) on scroll into view
5. **About teaser** — short mission statement, parallax offset image
6. **Projects grid** — cards animate in on scroll, link to `/projects/[slug]`
7. **Sponsors strip** — auto-scrolling horizontal logo marquee
8. **Footer** — page links, social icons, TR/EN toggle, copyright

### About (`/[locale]/about`)

- Team history (founded 2015, 94 members, 26 awards, 19 robots, 100+ graduates)
- Mission and values (trust, unity, collaboration, curiosity, responsibility, teamwork)
- Programs: NASA ACCP, ActFIRST, Iğdır STEM Center, PayaSTEM, Carbon Compass, CAMPUS@FIRST
- Content editable via admin `site_settings` table

### Team (`/[locale]/team`)

- Grid of member cards (photo, name, role)
- Separate sections for Mentors and Students
- Sourced from `team_members` table

### Projects (`/[locale]/projects`)

- Grid of project cards sourced from `projects` table
- Each card links to `/projects/[slug]` detail page
- Detail page: full description (bilingual), cover image

### Robots (`/[locale]/robots`)

- List of robots by year
- Each links to `/robots/[year]` detail: name, description, image gallery, specs

### Sponsors (`/[locale]/sponsors`)

- Tiered display: Title → Gold → Silver → Bronze
- Each sponsor: logo, name, optional website link
- Sourced from `sponsors` table

### Contact (`/[locale]/contact`)

- Contact email (from `site_settings`)
- Simple contact form (sends email via Supabase Edge Function or Resend)
- Social media links

---

## Database Schema

```sql
-- Countdown widget
CREATE TABLE countdown (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en text NOT NULL,
  title_tr text NOT NULL,
  target_date timestamptz NOT NULL,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Sponsors
CREATE TABLE sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text NOT NULL,
  website_url text,
  tier text NOT NULL CHECK (tier IN ('title', 'gold', 'silver', 'bronze')),
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Team members
CREATE TABLE team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role_en text NOT NULL,
  role_tr text NOT NULL,
  photo_url text,
  is_mentor boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Projects
CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title_en text NOT NULL,
  title_tr text NOT NULL,
  description_en text,
  description_tr text,
  cover_image_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Robots
CREATE TABLE robots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year int UNIQUE NOT NULL,
  name text NOT NULL,
  description_en text,
  description_tr text,
  images jsonb DEFAULT '[]',
  specs jsonb DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Global site settings (about text, social links, contact email, etc.)
CREATE TABLE site_settings (
  key text PRIMARY KEY,
  value_en text,
  value_tr text,
  updated_at timestamptz DEFAULT now()
);
```

---

## Admin Panel

Protected at `/admin/*` via Supabase Auth session check in middleware. Unauthenticated requests redirect to `/admin/login`.

### Auth

- Single admin account: email + password via Supabase Auth
- Password changeable from the Supabase dashboard or a settings page in admin
- Session stored in cookie, checked server-side on every admin route

### Admin Pages

| Page               | Manages                                                    |
| ------------------ | ---------------------------------------------------------- |
| `/admin/dashboard` | Overview stats, quick links                                |
| `/admin/countdown` | Set title (EN+TR), target date, toggle active/inactive     |
| `/admin/sponsors`  | CRUD sponsors, set tier, reorder, toggle visibility        |
| `/admin/team`      | CRUD members, upload photo, toggle mentor/student, reorder |
| `/admin/projects`  | CRUD projects, rich text (EN+TR), cover image              |
| `/admin/robots`    | CRUD robots by year, multi-image upload, specs editor      |
| `/admin/settings`  | About text, social links, contact email (all bilingual)    |

---

## Countdown Widget Logic

- Admin sets a countdown row with `is_active = true`
- Public home page fetches the single active countdown row at request time
- If no active row exists: countdown section is completely omitted from the rendered HTML (no empty div, no placeholder)
- If active row exists: renders a full-width section with title + live timer
- Only one countdown can be active at a time (enforced in admin UI — activating one deactivates others)

---

## Images

- Placeholder images sourced from `sparc5665.com` during initial build
- All image URLs stored in DB or hardcoded in `site_settings`
- Vercel Image Optimization used for all `<Image>` components
- Supabase Storage used for admin-uploaded images (team photos, sponsor logos, robot images)

---

## SEO

- `hreflang` alternate tags on every public page pointing to both `/en` and `/tr` equivalents
- `generateMetadata` on every page with locale-aware title and description
- Open Graph tags on all pages
- Sitemap generated via `next-sitemap` covering both locale variants of all routes

---

## Out of Scope

- Newsletter functionality
- First Journeys section
- Newspaper/media archive
- Multi-admin accounts (single shared account only)
- Payment / donation flows
