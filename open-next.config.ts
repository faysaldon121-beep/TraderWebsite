import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext config for Cloudflare Workers.
 *
 * Incremental Static Regeneration caching is intentionally left at its default
 * (in-memory, per-isolate). The app's ISR surface is a handful of blog and
 * marketing pages, so a KV-backed cache would be another binding to provision
 * for no measurable gain.
 */
export default defineCloudflareConfig({});
