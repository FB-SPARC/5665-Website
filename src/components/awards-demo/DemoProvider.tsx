"use client";

import { createContext, useContext, useSyncExternalStore, useState, type ReactNode } from "react";
import awardsData from "@/data/award-demo-awards.json";
import catalogData from "@/data/award-demo-catalog.json";
import { resolveAwardImage, type TrophyReference } from "@/lib/award-images";
import type { Award } from "@/types";

export interface DemoPhoto {
  id: string;
  url: string;
  caption: string;
  sourceUrl?: string;
  sourceName?: string;
}
interface DemoState {
  version: 1;
  photos: Record<string, DemoPhoto[]>;
  covers: Record<string, string>;
  overrides: Record<string, string>;
  customImages: Record<string, string>;
  addedAwards: Award[];
}
const impactId = "1cb85335-0f64-47c8-a061-a7349231601e";
const sustainabilityId = "a7d4f211-d29f-4e78-b751-45514c2c6ee0";
const initialState: DemoState = {
  version: 1,
  photos: {
    [impactId]: [
      { id: "impact-outdoors", url: "/demo/awards/impact-2023.jpg", caption: "Together with our 2023 FIRST Impact Award Finalist banner.", sourceName: "Arkas News", sourceUrl: "https://arkasnews.com/arkas-line-sponsors-impact-award-finalist-winner-sparc/" },
      { id: "impact-stage", url: "/demo/awards/impact-stage-2023.jpg", caption: "Our team celebrating at the 2023 FIRST Championship.", sourceName: "DHA", sourceUrl: "https://www.dha.com.tr/teknoloji/sparc-5665-robotik-takimi-houstonda-tekrardan-turkiyeyi-temsil-edecek-2393915" },
    ],
    [sustainabilityId]: [
      { id: "bosphorus-team", url: "/demo/awards/bosphorus-2026.jpg", caption: "SPARC at the 2026 Bosphorus Regional.", sourceName: "Uşak Haber · Fenerbahçe", sourceUrl: "https://usakhabergazetesi.com.tr/fenerbahce-dogus-sparctan-robotik-yarismada-cifte-basari" },
    ],
  },
  covers: {},
  overrides: {},
  customImages: {},
  addedAwards: [],
};
const STORAGE_KEY = "sparc-award-demo-v1";
let current: DemoState | undefined;
const listeners = new Set<() => void>();
function getSnapshot() {
  if (!current) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      current = parsed?.version === 1 && parsed.photos && parsed.covers && parsed.overrides ? { ...initialState, ...parsed } : initialState;
    } catch { current = initialState; }
  }
  return current!;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) { current = undefined; listener(); }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}
function save(next: DemoState) {
  // Write first so a quota failure never claims that a photo was saved.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  current = next;
  listeners.forEach((listener) => listener());
}
type Context = {
  awards: Award[];
  state: DemoState;
  catalog: TrophyReference[];
  trophyFor: (award: Award) => ReturnType<typeof resolveAwardImage>;
  update: (change: (previous: DemoState) => DemoState) => void;
  setCatalog: (catalog: TrophyReference[]) => void;
  reset: () => void;
};
const DemoContext = createContext<Context | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => initialState);
  const [catalog, setCatalog] = useState<TrophyReference[]>(catalogData);
  const awards: Award[] = [...state.addedAwards, ...awardsData].sort((a, b) => b.year - a.year || a.display_order - b.display_order);
  return <DemoContext.Provider value={{ awards, state, catalog, setCatalog,
    trophyFor: (award) => {
      const custom = state.customImages[award.id];
      if (custom) return { reference: { id: `custom-${award.id}`, title: "Custom award image", image: custom, tags: [], sourceUrl: "" }, kind: "family" };
      const override = state.overrides[award.id];
      const reference = override ? catalog.find((item) => item.id === override) : null;
      return reference ? { reference, kind: "family" } : resolveAwardImage(award, catalog);
    },
    update: (change) => save(change(getSnapshot())),
    reset: () => save(initialState),
  }}>{children}</DemoContext.Provider>;
}
export function useAwardDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("Award demo must be inside DemoProvider");
  return context;
}
