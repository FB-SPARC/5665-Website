// Weekly / Magazines / Books / Manuals are the same PDF-card section with
// different names — all rows live in the `weeklies` table, split by `kind`.
export const PUBLICATIONS = {
  weekly: {
    path: "/weekly",
    folder: "weeklies",
    admin: { path: "/admin/weeklies", plural: "Weeklies", singular: "Weekly", noun: "edition", icon: "📰" },
    en: { title: "Weekly", tagline: "Our team's weekly newspaper", meta: "The weekly newspaper of SPARC 5665 FRC Robotics Team.", empty: "No editions yet." },
    tr: { title: "Haftalık", tagline: "Takımımızın haftalık gazetesi", meta: "SPARC 5665 FRC Takımı'nın haftalık gazetesi.", empty: "Henüz baskı eklenmemiş." },
  },
  magazines: {
    path: "/magazines",
    folder: "magazines",
    admin: { path: "/admin/magazines", plural: "Magazines", singular: "Magazine", noun: "issue", icon: "📖" },
    en: { title: "Magazines", tagline: "Our team's magazines", meta: "Magazines published by SPARC 5665 FRC Robotics Team.", empty: "No issues yet." },
    tr: { title: "Dergiler", tagline: "Takımımızın dergileri", meta: "SPARC 5665 FRC Takımı'nın yayımladığı dergiler.", empty: "Henüz sayı eklenmemiş." },
  },
  books: {
    path: "/books",
    folder: "books",
    admin: { path: "/admin/books", plural: "Books", singular: "Book", noun: "book", icon: "📚" },
    en: { title: "Books", tagline: "Books written by our team", meta: "Books published by SPARC 5665 FRC Robotics Team.", empty: "No books yet." },
    tr: { title: "Kitaplar", tagline: "Takımımızın yazdığı kitaplar", meta: "SPARC 5665 FRC Takımı'nın yayımladığı kitaplar.", empty: "Henüz kitap eklenmemiş." },
  },
  manuals: {
    path: "/manuals",
    folder: "manuals",
    admin: { path: "/admin/manuals", plural: "Manuals", singular: "Manual", noun: "manual", icon: "📘" },
    en: { title: "Manuals", tagline: "Guides and manuals from our team", meta: "Guides and manuals published by SPARC 5665 FRC Robotics Team.", empty: "No manuals yet." },
    tr: { title: "Manueller", tagline: "Takımımızın hazırladığı manueller", meta: "SPARC 5665 FRC Takımı'nın hazırladığı manueller.", empty: "Henüz manuel eklenmemiş." },
  },
} as const;

export type PublicationKind = keyof typeof PUBLICATIONS;

export const PUBLICATION_KINDS = Object.keys(PUBLICATIONS) as PublicationKind[];

export function pubText(kind: PublicationKind, locale: string) {
  return locale === "tr" ? PUBLICATIONS[kind].tr : PUBLICATIONS[kind].en;
}
