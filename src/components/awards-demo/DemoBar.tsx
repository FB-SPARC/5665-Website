import Link from "next/link";
export default function DemoBar({ locale, admin = false }: { locale: string; admin?: boolean }) {
  const base = `/${locale}/demo/awards`;
  return <div className="ad-demo-bar"><div className="award-content ad-demo-bar-inner">
    <span><strong>{locale === "tr" ? "Etkileşimli demo" : "Interactive demo"}</strong><span className="ad-demo-note"> · {locale === "tr" ? "Değişiklikler yalnızca bu tarayıcıda saklanır" : "Changes stay in this browser"}</span></span>
    <nav aria-label="Demo views"><Link href={base} aria-current={!admin ? "page" : undefined}>{locale === "tr" ? "Ziyaretçi görünümü" : "Public preview"}</Link><Link href={`/demo-admin/awards/${locale}`} aria-current={admin ? "page" : undefined}>{locale === "tr" ? "Yönetici görünümü" : "Admin preview"}</Link></nav>
  </div></div>;
}
