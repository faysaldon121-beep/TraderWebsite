/**
 * Author identity and the contact route.
 *
 * The site used to publish three email addresses nobody monitored
 * (`hello@`, `abuse@`, `privacy@easyqr.app`) and claim a reply within one
 * business day. The owner confirmed there is no inbox, so the honest route is
 * the public issue tracker. These tests keep it that way, and keep the byline
 * pointing at a real person.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { AUTHOR, longDate } from "../src/lib/author";
import { POSTS } from "../src/lib/posts";

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), "utf8");

describe("Author identity comes from one place", () => {
  test("the pen name and published role are what the owner supplied", () => {
    assert.equal(AUTHOR.name, "faysaldon");
    assert.equal(AUTHOR.role, "CEO of Al Afin Gaming Record");
    assert.equal(AUTHOR.initials, "F", "monogram, not a fabricated photo");
  });

  test("no email is published, because none is monitored", () => {
    assert.equal("email" in AUTHOR, false);
  });

  test("the support route is the public issue tracker", () => {
    assert.match(AUTHOR.issues, /^https:\/\/github\.com\/.+\/issues$/);
  });

  test("dates render consistently", () => {
    assert.equal(longDate("2026-12-19"), "19 December 2026");
    assert.equal(longDate("not-a-date"), "not-a-date");
  });
});

describe("No page publishes an unmonitored address", () => {
  const files = [
    "src/app/contact/page.tsx",
    "src/app/privacy/page.tsx",
    "src/app/terms/page.tsx",
    "src/app/about/page.tsx",
    "src/app/pricing/page.tsx",
  ];

  for (const file of files) {
    test(`${file} has no mailto: and no @easyqr.app address`, () => {
      const source = read(file);
      assert.equal(source.includes("mailto:"), false, "no mailto links while no inbox exists");
      assert.equal(/[\w.+-]+@easyqr\.app/.test(source), false, "no published address");
    });
  }

  test("the contact page still says how to reach a human", () => {
    const contact = read("src/app/contact/page.tsx");
    assert.ok(contact.includes("AUTHOR.issues"));
    assert.ok(contact.includes("no support inbox"), "the limitation is stated, not hidden");
  });
});

describe("Every post carries a named byline", () => {
  const posts = POSTS.map((p) => `src/app/blog/${p.slug}/page.mdx`);

  for (const file of posts) {
    test(`${file} renders PostHeader (byline + date + schema)`, () => {
      const source = read(file);
      assert.ok(source.includes("<PostHeader"), `${file} has no byline`);
      assert.ok(source.includes("description="), "the schema needs the description");
    });
  }

  test("the schema names the person, not an anonymous organisation", () => {
    const schema = read("src/components/blog/post-schema.tsx");
    assert.ok(schema.includes('"@type": "Person"'));
    assert.ok(schema.includes("AUTHOR.name"));
    assert.ok(schema.includes("jobTitle"));
  });

  test("the byline links to the about page", () => {
    assert.ok(read("src/components/blog/post-header.tsx").includes("AUTHOR.aboutPath"));
  });
});

describe("The about page is discoverable but honest", () => {
  test("it is in the sitemap and linked from the home page FAQ", () => {
    assert.ok(read("src/app/sitemap.ts").includes('"/about"'));
    assert.ok(read("src/app/page.tsx").includes('href="/about"'));
  });

  test("it states what the site does not do", () => {
    const about = read("src/app/about/page.tsx");
    assert.ok(about.includes("What EasyQR does not do"));
    assert.ok(about.toLowerCase().includes("editable destinations"), "dynamic codes are named as missing");
  });

  test("it carries AboutPage + Person structured data", () => {
    const about = read("src/app/about/page.tsx");
    assert.ok(about.includes('"@type": "AboutPage"'));
    assert.ok(about.includes('"@type": "Person"'));
  });
});
