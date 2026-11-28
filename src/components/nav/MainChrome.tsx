"use client";

import { usePathname } from "next/navigation";

// The ActFIRST sub-site (/[locale]/actfirst) brings its own nav and footer.
export default function MainChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return /^\/[a-z]{2}\/actfirst(\/|$)/.test(pathname) ? null : children;
}
