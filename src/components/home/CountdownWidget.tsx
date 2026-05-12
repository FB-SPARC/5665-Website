"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { Countdown } from "@/types";

interface Props {
  countdown: Countdown;
  locale: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(targetDate: string): TimeLeft | null {
  const diff = new Date(targetDate).getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

const TILE_KEYS = ["days", "hours", "minutes", "seconds"] as const;

export default function CountdownWidget({ countdown, locale }: Props) {
  const t = useTranslations("countdown");
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    // Initialize on client to avoid SSR/hydration mismatch (Date.now() differs)
    setTimeLeft(getTimeLeft(countdown.target_date));
    const id = setInterval(() => {
      setTimeLeft(getTimeLeft(countdown.target_date));
    }, 1000);
    return () => clearInterval(id);
  }, [countdown.target_date]);

  const title = locale === "tr" ? countdown.title_tr : countdown.title_en;

  const tiles = timeLeft
    ? TILE_KEYS.map((key, i) => ({
        label: t(key),
        value: timeLeft[key],
        delay: 160 + i * 60,
      }))
    : [];

  return (
    <section
      className="w-full py-16 px-4 section-mid section-shell"
      style={{ borderLeft: "4px solid #FFCD00" }}
    >
      <div className="max-w-4xl mx-auto">
        <p
          className="reveal-up display-eyebrow text-xs font-bold mb-3"
          style={{ color: "#FFCD00", animationDelay: "0ms" }}
        >
          {t("time_until")}
        </p>
        <h2
          className="reveal-up display-title text-xl md:text-2xl font-black text-white mb-10"
          style={{ animationDelay: "80ms" }}
        >
          {title}
        </h2>

        {timeLeft === null ? (
          <p
            className="reveal-up text-xl font-semibold"
            style={{ color: "#FFCD00", animationDelay: "160ms" }}
          >
            {t("started")}
          </p>
        ) : (
          <div className="flex flex-wrap gap-4 md:gap-6">
            {tiles.map(({ label, value, delay }) => (
              <div
                key={label}
                className="reveal-up flex flex-col items-center rounded-xl px-5 py-4"
                style={{
                  animationDelay: `${delay}ms`,
                  backgroundColor: "#121f3a",
                  border: "1px solid rgba(255,205,0,0.15)",
                  minWidth: "88px",
                }}
              >
                <span
                  className="text-5xl md:text-6xl font-black tabular-nums leading-none"
                  style={{ color: "#FFCD00" }}
                >
                  {pad(value)}
                </span>
                <span
                  className="text-xs font-bold tracking-widest uppercase mt-3"
                  style={{ color: "#9CA3AF" }}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
