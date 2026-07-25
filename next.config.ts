import type { NextConfig } from "next";

/**
 * GitHub Pages serves a project site under a repo-name subpath
 * (`https://<user>.github.io/<repo>/`), so the production build must be told
 * that prefix or every asset and link resolves to the wrong URL. `basePath`
 * covers both routing and the `_next` asset paths; it is applied only for the
 * production build so `next dev` still runs at the bare root.
 */
const repo = "bigbrain";
const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // Emit a fully static site into `out/` — no Node server at runtime.
  output: "export",

  // The Pages subpath. Dev stays at `/` for a normal local workflow.
  basePath: isProd ? `/${repo}` : undefined,

  // Directory index files (`day/5/index.html`) map cleanly onto a static host
  // and sidestep GitHub Pages' `.html` extension guessing.
  trailingSlash: true,

  // The static export has no image-optimisation server. The app uses no
  // `next/image`, but this keeps the export self-consistent regardless.
  images: { unoptimized: true },

  /**
   * The dev server only trusts the hostname it was started with (`localhost`),
   * and blocks dev-only assets requested from any other origin. Loading the app
   * via `127.0.0.1` therefore serves the HTML but silently drops the client
   * bundle, so the page renders and never hydrates. Allowing the loopback IP
   * makes both spellings of "this machine" work.
   *
   * Development only — this has no effect on a production build.
   */
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
