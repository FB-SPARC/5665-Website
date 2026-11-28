import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import type { Project } from "@/types";

// Palette sampled from @actfirstofficial posts and logo.
export const AF = {
  paper: "#dfe9d0",
  paperDeep: "#cfdcbd",
  ink: "#1d3b18",
  forest: "#24561c",
  green: "#50a532",
  muted: "#4d6345",
  line: "rgba(29,59,24,0.28)",
  orange: "#ef8915",
  navy: "#28224d",
  blue: "#1f609b",
  red: "#e0262c",
} as const;

export const AF_BASE = "/actfirst";

const KEYS = [
  "tagline",
  "intro",
  "explanation",
  "vision",
  "mission",
  "ambassador",
  "booklet_url",
  "join_url",
  "instagram_url",
] as const;
export type ActFirstKey = (typeof KEYS)[number];

// Fallbacks so the page renders before the admin saves anything.
const DEFAULTS: Record<ActFirstKey, { en: string; tr: string }> = {
  tagline: { en: "Small Actions, United Impact!", tr: "Küçük Adımlar, Birleşik Etki!" },
  intro: {
    en: "With our ambassadors, we turn awareness into action.",
    tr: "Elçilerimizle farkındalığı eyleme dönüştürüyoruz.",
  },
  explanation: {
    en: "ActFIRST is a global movement designed to turn inspiration into action. We provide ambassadors with monthly missions aligned with international awareness days, encouraging them to create local impact projects and share their outcomes.",
    tr: "ActFIRST, ilhamı eyleme dönüştürmek için tasarlanmış küresel bir harekettir. Elçilerimize uluslararası farkındalık günleriyle uyumlu aylık görevler veriyor, yerel etki projeleri oluşturmalarını ve sonuçlarını paylaşmalarını teşvik ediyoruz.",
  },
  vision: {
    en: "Our vision is a future where communities do not only identify challenges but actively take action to address them.",
    tr: "Vizyonumuz, toplulukların yalnızca sorunları tespit etmediği, aynı zamanda onları çözmek için harekete geçtiği bir gelecektir.",
  },
  mission: {
    en: "Our mission is to build a culture of continuous action within the FIRST community, making STEM outreach inclusive, accessible, and sustainable.",
    tr: "Misyonumuz, FIRST topluluğu içinde sürekli eylem kültürü oluşturmak ve STEM erişimini kapsayıcı, ulaşılabilir ve sürdürülebilir kılmaktır.",
  },
  ambassador: {
    en: "1. **Sign up.** Fill in the ambassador sign-up form and join the ActFIRST network.\n2. **Join our Google Classroom.** Monthly tasks are uploaded to Google Classroom — that's where you get each mission.\n3. **Plan a local action.** Turn the task into a small project for your team, school or community.\n4. **Take action.** Do it, and capture photos, videos and what changed.\n5. **Post it on Google Classroom.** Upload your completed task to Google Classroom.\n6. **Share it.** Also post your outcome with #ActFIRST and tag @actfirstofficial.",
    tr: "1. **Kaydol.** Elçi kayıt formunu doldur ve ActFIRST ağına katıl.\n2. **Google Classroom'a katıl.** Aylık görevler Google Classroom'a yüklenir; her görevi oradan alırsın.\n3. **Yerel bir eylem planla.** Görevi takımın, okulun veya topluluğun için küçük bir projeye dönüştür.\n4. **Harekete geç.** Uygula; fotoğraf, video ve yarattığın değişimi kaydet.\n5. **Google Classroom'da paylaş.** Tamamladığın görevi Google Classroom'a yükle.\n6. **Duyur.** Sonucunu #ActFIRST ile de paylaş ve @actfirstofficial hesabını etiketle.",
  },
  booklet_url: { en: "", tr: "" },
  join_url: { en: "https://docs.google.com/forms/d/e/1FAIpQLSd3zWYXtvC8-1Bp2bbuHfdhVXI3jBsfZhR1rXTS1jamhZsERQ/viewform", tr: "https://docs.google.com/forms/d/e/1FAIpQLSd3zWYXtvC8-1Bp2bbuHfdhVXI3jBsfZhR1rXTS1jamhZsERQ/viewform" },
  instagram_url: {
    en: "https://www.instagram.com/actfirstofficial",
    tr: "https://www.instagram.com/actfirstofficial",
  },
};

export async function getActFirstText(locale: string) {
  "use cache";
  cacheLife("hours");
  const { data } = await createPublicClient()
    .from("site_settings")
    .select("key, value_en, value_tr")
    .in("key", KEYS.map((k) => `actfirst_${k}`));
  const lang = locale === "tr" ? "tr" : "en";
  return Object.fromEntries(
    KEYS.map((k) => {
      const row = data?.find((r) => r.key === `actfirst_${k}`);
      const v = lang === "tr" ? row?.value_tr : row?.value_en;
      return [k, v || row?.value_en || DEFAULTS[k][lang]];
    }),
  ) as Record<ActFirstKey, string>;
}

export async function getActFirstProjects() {
  "use cache";
  cacheLife("hours");
  const { data } = await createPublicClient()
    .from("actfirst_projects")
    .select("*")
    .eq("is_active", true)
    .order("display_order");
  return (data ?? []) as Project[];
}

export async function getActFirstProject(slug: string) {
  "use cache";
  cacheLife("hours");
  const { data } = await createPublicClient()
    .from("actfirst_projects")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  return data as Project | null;
}

export const CATEGORIES = {
  project: { en: "Projects", tr: "Projeler", one: { en: "Project", tr: "Proje" } },
  book: { en: "Books", tr: "Kitaplar", one: { en: "Book", tr: "Kitap" } },
  video: { en: "Videos", tr: "Videolar", one: { en: "Video", tr: "Video" } },
  poster: { en: "Posters", tr: "Afişler", one: { en: "Poster", tr: "Afiş" } },
  education: { en: "Education", tr: "Eğitim", one: { en: "Education", tr: "Eğitim" } },
  other: { en: "Other", tr: "Diğer", one: { en: "Other", tr: "Diğer" } },
} as const;
export type Category = keyof typeof CATEGORIES;

/** YouTube watch/short/embed URL → embed URL, else null. */
export function youtubeEmbed(url: string | null | undefined) {
  const id = url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export function tr(locale: string, en: string, trText: string) {
  return locale === "tr" ? trText : en;
}
