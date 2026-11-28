import type { PublicationKind } from "@/lib/publications";
import type { SponsorTier } from "@/lib/sponsors";

export type MemberGroup = "mentor" | "management" | "student";

export interface Sponsor {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
  tier: SponsorTier;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role_en: string;
  role_tr: string;
  photo_url: string | null;
  member_group: MemberGroup;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Project {
  id: string;
  slug: string;
  title_en: string;
  title_tr: string;
  description_en: string | null;
  description_tr: string | null;
  cover_image_url: string | null;
  is_active: boolean;
  created_at: string;
  /** actfirst_projects only */
  category?: "project" | "book" | "video" | "poster" | "education" | "other";
  link_url?: string | null;
}

export interface RobotSpec {
  key_en: string;
  key_tr: string;
  value_en: string;
  value_tr: string;
}

export interface Robot {
  id: string;
  year: number;
  slug: string;
  name: string;
  description_en: string | null;
  description_tr: string | null;
  images: string[];
  specs: RobotSpec[];
  is_active: boolean;
  created_at: string;
}

export interface Countdown {
  id: string;
  title_en: string;
  title_tr: string;
  target_date: string;
  is_active: boolean;
  created_at: string;
}

export interface SiteSetting {
  key: string;
  value_en: string | null;
  value_tr: string | null;
  updated_at: string;
}

export interface Award {
  id: string;
  title_en: string;
  title_tr: string;
  event_en: string;
  event_tr: string;
  year: number;
  category_en: string | null;
  category_tr: string | null;
  is_active: boolean;
  display_order: number;
  home_order: number | null;
  golden_border: boolean;
  image_override_url?: string | null;
  auto_image_url?: string | null;
  auto_image_source_url?: string | null;
  auto_image_catalog_id?: string | null;
  image_match_status?: "season" | "family" | "missing";
  created_at: string;
}

export interface AwardPhoto {
  id: string;
  award_id: string;
  image_url: string;
  storage_path: string;
  caption_en: string;
  caption_tr: string;
  display_order: number;
  is_cover: boolean;
  is_published: boolean;
  created_at: string;
}

export interface Resource {
  id: string;
  label_en: string;
  label_tr: string;
  desc_en: string | null;
  desc_tr: string | null;
  href: string | null;
  category: "technical" | "media" | "external";
  icon: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Program {
  id: string;
  name_en: string;
  name_tr: string;
  description_en: string | null;
  description_tr: string | null;
  href: string | null;
  icon: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface AboutValue {
  id: string;
  label_en: string;
  label_tr: string;
  icon: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Weekly {
  id: string;
  kind: PublicationKind;
  title_en: string;
  title_tr: string;
  week_date: string; // ISO date string e.g. "2025-05-12"
  pdf_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}
