import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { SiteFooter } from "@/components/site-footer";
import { studioFonts } from "@/studio/fonts";
import "@/studio/studio.css";

export const metadata: Metadata = {
  title: "Admin — WelcomeMe",
  robots: { index: false, follow: false },
};

/** The admin panel: legal documents and the price. The API checks the ADMIN role on every call. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`st-root ${studioFonts} flex flex-col`}>
      <div className="flex-1">
        <AdminShell>{children}</AdminShell>
      </div>
      <SiteFooter />
    </div>
  );
}
