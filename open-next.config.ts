import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import type { OpenNextConfig } from "@opennextjs/aws/types/open-next.js";

/**
 * OpenNext config for Cloudflare Workers.
 *
 * Incremental Static Regeneration caching is intentionally left at its default
 * (in-memory, per-isolate). The app's ISR surface is a handful of blog and
 * marketing pages, so a KV-backed cache would be another binding to provision
 * for no measurable gain.
 *
 * `buildCommand` is explicit for one reason: OpenNext's default is `npm run
 * build`, and this project's `build` script *is* OpenNext's build, so the
 * default would call itself forever. Pointing it at `build:next` (a plain
 * `next build`) means `npm run build` — which is what Cloudflare Workers Builds
 * and most CI run by default — produces both `.next` and a deployable
 * `.open-next`, with no recursion.
 */
const cloudflare = defineCloudflareConfig({});

const config: OpenNextConfig = {
  ...cloudflare,
  buildCommand: "npm run build:next",
};

export default config;
