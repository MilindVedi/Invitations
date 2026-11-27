import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A self-contained `.next/standalone` server with only the dependencies it
  // uses — what the Dockerfile copies into the runtime image (as in JSMF).
  output: "standalone",
  experimental: {
    // src/proxy.ts buffers each proxied request body, 10 MB by default. Photo
    // uploads are capped at 8 MB by the API (MAX_IMAGE_UPLOAD_SIZE_MB); this
    // leaves room for multipart overhead. Raise both together.
    proxyClientMaxBodySize: "12mb",
  },
  // Photos come from the API (local driver) or GCS; plain <img> is used for
  // now, so no remote-image allowlist is needed yet.
};

export default nextConfig;
