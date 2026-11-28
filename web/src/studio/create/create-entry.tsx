"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

/**
 * The studio runs in the browser only: the draft and photos live in this
 * browser's storage, and rendering on the server would only show an empty
 * shell that then changes under the reader.
 */
const CreateStudio = dynamic(() => import("./create-studio").then((m) => m.CreateStudio), {
  ssr: false,
  loading: () => null,
});

export function CreateEntry() {
  return (
    <Suspense fallback={null}>
      <CreateStudio />
    </Suspense>
  );
}
