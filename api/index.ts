import { createRequire } from "module";

export const config = {
  maxDuration: 60,
};

let cachedApp: any = null;

function getExpressApp() {
  if (cachedApp) return cachedApp;
  const req = createRequire(import.meta.url);
  const loaded = req("./_server.cjs");
  cachedApp = loaded?.default || loaded;
  return cachedApp;
}

export default async function handler(req: any, res: any) {
  try {
    // Reconstruct original /api/* path when Vercel rewrites /api/<subpath> -> /api/index?__vercel_path=<subpath>
    if (typeof req.url === "string") {
      try {
        const parsedUrl = new URL(req.url, "http://localhost");
        const vercelPath = parsedUrl.searchParams.get("__vercel_path");
        if (vercelPath !== null) {
          parsedUrl.searchParams.delete("__vercel_path");
          const remainingQs = parsedUrl.searchParams.toString();
          const normalizedPath = vercelPath.replace(/^\/+/, "");
          req.url = `/api/${normalizedPath}${remainingQs ? `?${remainingQs}` : ""}`;
        }
      } catch {}
    }

    const app = getExpressApp();
    return app(req, res);
  } catch (err: any) {
    console.error("[Vercel /api/index] Unhandled invocation error:", err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          success: false,
          error: err?.message || "Serverless API error on Vercel.",
        })
      );
    }
  }
}
