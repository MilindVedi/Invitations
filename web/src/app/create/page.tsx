import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { CreateEntry } from "@/studio/create/create-entry";
import { studioFonts } from "@/studio/fonts";
import "@/studio/studio.css";

export const metadata: Metadata = {
  title: "Create your invitation — WelcomeMe",
  description: "Choose your occasion and a design, add your details, and watch your invitation come to life.",
};

export default function CreatePage() {
  return (
    <div className={`st-root ${studioFonts} flex flex-col`}>
      <div className="flex-1">
        <CreateEntry />
      </div>
      <SiteFooter clearFab />
    </div>
  );
}
