import type { Instrumentation } from "next";

/**
 * Every error Next.js catches on the server — a page render, a route handler,
 * a server action, the proxy — arrives here once. It is written as one
 * structured ERROR line (with the stack, shaped for Cloud Error Reporting), so
 * a failure in the web service is as findable as one in the API.
 *
 * Only identifiers and a redacted message are logged: the request's headers
 * (cookies, tokens) and the query string are deliberately left out.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  // Node only: the logger is plain console output, but keeps the edge bundle small.
  const { describeError, pathOnly, serverLog } = await import("@/lib/server/log");

  const info = describeError(error);
  const digest =
    typeof error === "object" && error !== null && "digest" in error ? String((error as { digest: unknown }).digest) : undefined;

  serverLog(
    "ERROR",
    "web.request_error",
    {
      method: request.method,
      path: pathOnly(request.path),
      routePath: context.routePath,
      routeType: context.routeType,
      routerKind: context.routerKind,
      renderSource: context.renderSource,
      digest,
      errorName: info.name,
      error: info.message,
    },
    info.stack ?? `${info.name}: ${info.message}`,
  );
};
