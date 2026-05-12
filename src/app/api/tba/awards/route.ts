import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const TBA_BASE = "https://www.thebluealliance.com/api/v3";
const TEAM_KEY = "frc5665";

async function tbaFetch(path: string) {
  const key = process.env.TBA_API_KEY;
  if (!key) throw new Error("TBA_API_KEY is not set");
  const res = await fetch(`${TBA_BASE}${path}`, {
    headers: { "X-TBA-Auth-Key": key },
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`TBA API error ${res.status}`);
  return res.json();
}

export async function GET(req: NextRequest) {
  // Require an authenticated admin session — protects the TBA API key
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: () => {},
      },
    },
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const year = req.nextUrl.searchParams.get("year");
  if (!year || !/^\d{4}$/.test(year)) {
    return NextResponse.json({ error: "Valid 4-digit year required" }, { status: 400 });
  }

  try {
    const [awards, events] = await Promise.all([
      tbaFetch(`/team/${TEAM_KEY}/awards/${year}`),
      tbaFetch(`/team/${TEAM_KEY}/events/${year}/simple`),
    ]);

    const eventMap: Record<string, string> = {};
    for (const e of events as { key: string; name: string }[]) {
      eventMap[e.key] = e.name;
    }

    type TBARaw = { name: string; event_key: string; year: number; award_type: number };
    const result = (awards as TBARaw[]).map((a) => ({
      uid: `${a.event_key}_${a.award_type}`,
      name: a.name,
      event_key: a.event_key,
      event_name: eventMap[a.event_key] ?? a.event_key,
      year: a.year,
      award_type: a.award_type,
    }));

    return NextResponse.json({ awards: result });
  } catch (err: unknown) {
    // Don't leak internal error details to the client
    console.error("[TBA proxy]", err);
    const isNotFound = err instanceof Error && err.message.includes("404");
    return NextResponse.json(
      { error: isNotFound ? "No data found for that year" : "Failed to fetch from TBA" },
      { status: isNotFound ? 404 : 502 },
    );
  }
}
