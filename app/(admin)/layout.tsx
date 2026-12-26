import { Suspense } from "react";
import { AdminShell } from "@/components/AdminShell";
import { PageSkeleton } from "@/components/Skeleton";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F5F6] px-6 py-8">
          <PageSkeleton />
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
