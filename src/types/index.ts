export interface Sponsor {
  id: string
  name: string
  logo_url: string
  website_url: string | null
  tier: 'title' | 'gold' | 'silver' | 'bronze'
  display_order: number
  is_active: boolean
  created_at: string
}

export interface TeamMember {
  id: string
  name: string
  role_en: string
  role_tr: string
  photo_url: string | null
  is_mentor: boolean
  display_order: number
  is_active: boolean
  created_at: string
}

export interface Project {
  id: string
  slug: string
  title_en: string
  title_tr: string
  description_en: string | null
  description_tr: string | null
  cover_image_url: string | null
  is_active: boolean
  created_at: string
}

export interface Robot {
  id: string
  year: number
  name: string
  description_en: string | null
  description_tr: string | null
  images: string[]
  specs: Record<string, string>
  is_active: boolean
  created_at: string
}

export interface Countdown {
  id: string
  title_en: string
  title_tr: string
  target_date: string
  is_active: boolean
  created_at: string
}

export interface SiteSetting {
  key: string
  value_en: string | null
  value_tr: string | null
  updated_at: string
}

export interface Award {
  id: string
  title_en: string
  title_tr: string
  event_en: string
  event_tr: string
  year: number
  category_en: string | null
  category_tr: string | null
  is_active: boolean
  display_order: number
  created_at: string
}

export interface Program {
  id: string
  name_en: string
  name_tr: string
  description_en: string | null
  description_tr: string | null
  icon: string
  is_active: boolean
  display_order: number
  created_at: string
}
