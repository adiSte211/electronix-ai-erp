import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { ComponentGallery, DashboardMock } from "@/components/admin/DesignDemos";

export const metadata: Metadata = {
  title: "מערכת העיצוב",
  robots: { index: false, follow: false },
};

/**
 * Living styleguide + admin screen mockups (dashboard, table screen) for frontend-dev.
 * Development only: returns 404 in production builds.
 */
export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <AdminShell>
      <DashboardMock />
      <div className="mt-16 border-t border-line pt-10">
        <h2 className="mb-8 text-[1.75rem] font-extrabold tracking-tight">ספריית רכיבים</h2>
        <ComponentGallery />
      </div>
    </AdminShell>
  );
}
