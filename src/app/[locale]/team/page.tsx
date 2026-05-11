import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import Image from "next/image";
import type { TeamMember } from "@/types";
import type { Metadata } from "next";

async function getTeamMembers() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("team_members")
    .select("*")
    .eq("is_active", true)
    .order("display_order");
  return (data ?? []) as TeamMember[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "team" });
  return {
    title: `${t("title")} — SPARC 5665`,
    description:
      locale === "tr"
        ? "SPARC 5665 FRC Takımı üyelerini ve mentörlerini tanıyın."
        : "Meet the members and mentors of SPARC 5665 FRC Robotics Team.",
  };
}

function MemberInitials({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const hue = (name.charCodeAt(0) * 37) % 360;
  return (
    <div
      className="w-full h-full flex items-center justify-center text-2xl font-extrabold text-white select-none"
      style={{
        background: `linear-gradient(135deg, hsl(${hue},50%,25%), hsl(${hue},60%,15%))`,
      }}
    >
      {initials}
    </div>
  );
}

function MemberCard({
  member,
  locale,
}: {
  member: TeamMember;
  locale: string;
}) {
  const role = locale === "tr" ? member.role_tr : member.role_en;
  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{
        backgroundColor: "#111827",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Photo */}
      <div className="relative w-full aspect-square overflow-hidden">
        {member.photo_url ? (
          <Image
            src={member.photo_url}
            alt={member.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        ) : (
          <MemberInitials name={member.name} />
        )}
        {/* Yellow bottom bar accent */}
        <div
          className="absolute bottom-0 left-0 right-0 h-1"
          style={{ backgroundColor: "#FFCD00" }}
        />
      </div>
      {/* Info */}
      <div className="p-4 flex flex-col gap-1">
        <p className="text-sm font-semibold text-white leading-snug">
          {member.name}
        </p>
        <p className="text-xs font-medium" style={{ color: "#FFCD00" }}>
          {role}
        </p>
      </div>
    </div>
  );
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "team" });

  const allMembers = await getTeamMembers();
  const mentors = allMembers.filter((m) => m.is_mentor);
  const students = allMembers.filter((m) => !m.is_mentor);

  return (
    <div
      style={{ backgroundColor: "#0A0F1E", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="relative flex items-end pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{ minHeight: "35vh" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(0,51,153,0.3) 0%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto w-full">
          <AnimateOnScroll>
            <div
              className="w-16 h-1 rounded-full mb-6"
              style={{ backgroundColor: "#FFCD00" }}
            />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none">
              {t("title")}
            </h1>
          </AnimateOnScroll>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {/* Mentors */}
        {mentors.length > 0 && (
          <section className="mb-20">
            <AnimateOnScroll>
              <div className="flex items-center gap-4 mb-10">
                <div
                  className="w-8 h-1 rounded-full"
                  style={{ backgroundColor: "#FFCD00" }}
                />
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {t("mentors")}
                </h2>
                <span
                  className="ml-2 text-sm font-semibold px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: "rgba(255,205,0,0.12)",
                    color: "#FFCD00",
                  }}
                >
                  {mentors.length}
                </span>
              </div>
            </AnimateOnScroll>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {mentors.map((member, i) => (
                <AnimateOnScroll key={member.id} delay={i * 0.05}>
                  <MemberCard member={member} locale={locale} />
                </AnimateOnScroll>
              ))}
            </div>
          </section>
        )}

        {/* Students */}
        {students.length > 0 && (
          <section>
            <AnimateOnScroll>
              <div className="flex items-center gap-4 mb-10">
                <div
                  className="w-8 h-1 rounded-full"
                  style={{ backgroundColor: "#FFCD00" }}
                />
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {t("students")}
                </h2>
                <span
                  className="ml-2 text-sm font-semibold px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: "rgba(255,205,0,0.12)",
                    color: "#FFCD00",
                  }}
                >
                  {students.length}
                </span>
              </div>
            </AnimateOnScroll>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {students.map((member, i) => (
                <AnimateOnScroll
                  key={member.id}
                  delay={Math.min(i * 0.04, 0.5)}
                >
                  <MemberCard member={member} locale={locale} />
                </AnimateOnScroll>
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {allMembers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-4xl"
              style={{ backgroundColor: "rgba(255,205,0,0.1)" }}
            >
              👥
            </div>
            <p className="text-lg font-medium" style={{ color: "#9CA3AF" }}>
              Team members coming soon.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
