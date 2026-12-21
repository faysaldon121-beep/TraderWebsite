/**
 * Internal-linking integrity for the blog.
 *
 * The link graph is generated from `POSTS`, so a typo in a slug silently
 * produces a dead card instead of an error. These tests fail the build instead.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { POSTS, getPost, relatedPosts, postsByTag } from "../src/lib/posts";

describe("Post registry", () => {
  test("every post has a metadata file and at least one tag", () => {
    for (const p of POSTS) {
      assert.ok(existsSync(`src/app/blog/${p.slug}/page.mdx`), `missing MDX for ${p.slug}`);
      assert.ok(p.tags.length > 0, `${p.slug} has no tags`);
      assert.ok(p.readingMinutes > 0 && p.title.length > 10);
    }
  });

  test("slugs are unique", () => {
    assert.equal(new Set(POSTS.map((p) => p.slug)).size, POSTS.length);
  });

  test("every MDX post is registered (no orphan content files)", () => {
    for (const p of POSTS) assert.ok(getPost(p.slug), `${p.slug} not resolvable`);
  });
});

describe("Related posts", () => {
  test("never links a post to itself", () => {
    for (const p of POSTS) {
      assert.ok(!relatedPosts(p.slug, 3).some((r) => r.slug === p.slug), `${p.slug} links to itself`);
    }
  });

  test("respects the limit and only returns posts sharing a tag", () => {
    for (const p of POSTS) {
      const related = relatedPosts(p.slug, 2);
      assert.ok(related.length <= 2);
      for (const r of related) {
        assert.ok(r.tags.some((t) => p.tags.includes(t)), `${p.slug} → ${r.slug} shares no tag`);
      }
    }
  });

  test("unknown slug returns an empty list instead of throwing", () => {
    assert.deepEqual(relatedPosts("does-not-exist"), []);
  });

  test("postsByTag filters by cluster", () => {
    const pricing = postsByTag("pricing");
    assert.ok(pricing.length > 0);
    assert.ok(pricing.every((p) => p.tags.includes("pricing")));
  });
});

describe("Type pages' related reading", () => {
  test("every slug referenced in a type page resolves to a real post", () => {
    const pages = ["wifi", "vcard", "whatsapp", "url"].map((t) => `src/app/${t}-qr-code-generator/page.tsx`);
    for (const page of pages) {
      const src = readFileSync(page, "utf8");
      const match = src.match(/reading:\s*\[([^\]]*)\]/);
      assert.ok(match, `${page} has no reading list`);
      const slugs = [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      assert.ok(slugs.length >= 2, `${page} should link at least two posts`);
      for (const s of slugs) assert.ok(getPost(s), `${page} references unknown post "${s}"`);
    }
  });
});
