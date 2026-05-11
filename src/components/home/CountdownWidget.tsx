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

export default function CountdownWidget({ countdown, locale }: Props) {
  const t = useTranslations("countdown");
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() =>
    getTimeLeft(countdown.target_date),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft(getTimeLeft(countdown.target_date));
    }, 1000);
    return () => clearInterval(id);
  }, [countdown.target_date]);

  const title = locale === "tr" ? countdown.title_tr : countdown.title_en;

  return (
    <section className="w-full py-5 px-4 section-mid section-shell">
      <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-x-8 gap-y-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold tracking-widest uppercase mb-0.5" style={{ color: "#FFCD00" }}>
            Upcoming
          </p>
          <h2 className="text-sm font-bold text-white truncate">{title}</h2>
        </div>

        {timeLeft === null ? (
          <span className="text-sm font-bold" style={{ color: "#FFCD00" }}>
            {locale === "tr" ? "Başladı!" : "Event has started!"}
          </span>
        ) : (
          <div className="flex items-center gap-4 shrink-0">
            {(
              [
                { label: t("days"), value: timeLeft.days },
                { label: t("hours"), value: timeLeft.hours },
                { label: t("minutes"), value: timeLeft.minutes },
                { label: t("seconds"), value: timeLeft.seconds },
              ] as { label: string; value: number }[]
            ).map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center">
                <span
                  className="text-2xl font-black tabular-nums leading-none"
                  style={{ color: "#FFCD00" }}
                >
                  {pad(value)}
                </span>
                <span
                  className="text-xs font-medium tracking-widest uppercase mt-0.5"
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
