import type { Metadata } from "next";
import { CreateEntry } from "@/studio/create/create-entry";
import { studioFonts } from "@/studio/fonts";
import "@/studio/studio.css";

export const metadata: Metadata = {
  title: "Create your invitation — WelcomeMe",
  description: "Choose your occasion and a design, add your details, and watch your invitation come to life.",
};

export default function CreatePage() {
  return (
    <div className={`st-root ${studioFonts}`}>
      <CreateEntry />
    </div>
  );
}
