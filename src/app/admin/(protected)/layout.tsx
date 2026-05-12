import AdminShell from "@/components/admin/AdminShell";
import { Suspense } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminShell>
      <Suspense
        fallback={<div className="animate-pulse h-8 bg-gray-100 rounded" />}
      >
        {children}
      </Suspense>
    </AdminShell>
  );
}
