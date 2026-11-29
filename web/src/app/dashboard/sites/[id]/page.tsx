"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { RequireAuth } from "@/components/require-auth";
import { SiteEditor } from "@/studio/editor/site-editor";
import { studioFonts } from "@/studio/fonts";
import "@/studio/studio.css";

/** The editor for one invitation — see studio/editor. */
export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <div className={`st-root ${studioFonts} flex flex-col`}>
      <div className="flex-1">
        <RequireAuth>
          <Suspense fallback={null}>
            <SiteEditor id={id} />
          </Suspense>
        </RequireAuth>
      </div>
      <SiteFooter clearFab />
    </div>
  );
}
