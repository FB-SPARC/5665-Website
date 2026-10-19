"use client";
import Link from "next/link";
import { useAwardDemo } from "./DemoProvider";
import AwardVisual from "./AwardVisual";
import DemoBar from "./DemoBar";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import settings from "@/data/award-demo-settings.json";

export default function AwardDemoIndex({ locale }: { locale: string }) {
  const { awards, state, trophyFor } = useAwardDemo();
  const tr = locale === "tr";
  const years = [...new Set(awards.map((award) => award.year))];
  const get = (key: string) => settings.find((item) => item.key === key)?.value_en;
  const streak = get(tr ? "award_streak_desc_tr" : "award_streak_desc_en");
  return <><DemoBar locale={locale} /><div style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}>
    <section className="pt-32 pb-14 px-4 sm:px-6 lg:px-8"><div className="max-w-5xl mx-auto flex flex-wrap items-end justify-between gap-6"><h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-none">{tr ? "Ödüller" : "Awards"}</h1><div className="flex items-baseline gap-2 pb-1"><span className="display-title text-5xl font-black tabular-nums" style={{ color: "#FFCD00" }}>{awards.length}</span><span className="text-sm" style={{ color: "#9CA3AF" }}>{tr ? "kazanılan ödül" : "awards earned"}</span></div></div></section>
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-14"><div className="flex items-center gap-4 rounded-2xl px-6 py-5" style={{ background: "linear-gradient(135deg, rgba(255,205,0,0.08) 0%, rgba(0,51,153,0.12) 100%)", border: "1px solid rgba(255,205,0,0.25)" }}><span className="text-3xl shrink-0">🏆</span><p className="text-sm sm:text-base leading-relaxed" style={{ color: "#D1D5DB" }}>{streak || (tr ? "FRC tarihindeki ödüllerimiz ve başarılarımız." : "Our awards and achievements through the years.")}</p></div></div>
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-24"><div className="space-y-16">{years.map((year) => {
      const group = awards.filter((award) => award.year === year);
      return <div key={year}><AnimateOnScroll><div className="flex items-center gap-4 mb-8"><span className="display-title text-4xl md:text-5xl font-black leading-none" style={{ color: "#FFCD00" }}>{year}</span><div className="flex-1 h-px" style={{ backgroundColor: "rgba(255,205,0,0.2)" }} /><span className="text-sm font-semibold" style={{ color: "#9CA3AF" }}>{group.length} {tr ? "ödül" : group.length === 1 ? "award" : "awards"}</span></div></AnimateOnScroll><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{group.map((award, i) => {
        const manual = Boolean(state.customImages[award.id] || state.overrides[award.id]);
        return <AnimateOnScroll key={award.id} delay={Math.min(i * .07, .35)}><Link href={`/${locale}/demo/awards/${award.id}`} className={`ad-original-card ${award.golden_border ? "ad-original-gold" : ""}`}>
          <div className="ad-original-content"><div className="ad-original-text"><h3 title={tr ? award.title_tr || award.title_en : award.title_en}>{tr ? award.title_tr || award.title_en : award.title_en}</h3><div className="ad-card-meta"><p>{tr ? award.event_tr || award.event_en : award.event_en}</p></div>{(tr ? award.category_tr : award.category_en) && <span className="ad-original-category">{tr ? award.category_tr : award.category_en}</span>}</div><AwardVisual key={`${award.id}-${trophyFor(award)?.reference.id}`} award={award} reference={trophyFor(award)?.reference} manual={manual} /></div>
        </Link></AnimateOnScroll>;
      })}</div></div>;
    })}</div></div>
  </div></>;
}
