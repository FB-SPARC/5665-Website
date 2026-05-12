import AdminSidebar from "@/components/admin/AdminSidebar";
import { Suspense } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{ background: "#f9fafb", color: "#111827" }}
      className="flex h-screen overflow-hidden"
    >
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-8" style={{ color: "#111827" }}>
        <Suspense
          fallback={<div className="animate-pulse h-8 bg-gray-100 rounded" />}
        >
          {children}
        </Suspense>
      </main>
    </div>
  );
}
