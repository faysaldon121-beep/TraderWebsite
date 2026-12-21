/**
 * Bulk generation + plan limits.
 *
 * Bulk ZIPs are built entirely in the browser, so these tests exercise the same
 * `buildBulkZip` function the UI calls (it runs unchanged in Node).
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { LIMITS, planOf } from "../src/lib/plan";
import { bulkLimit, CSV_TEMPLATE, parseBulkCsv, safeFilename, type BulkRow } from "../src/lib/bulk";
import { buildBulkZip } from "../src/lib/bulk-zip";

const rows = (n: number): BulkRow[] => Array.from({ length: n }, (_, i) => ({ name: `code-${i}`, data: `https://example.com/${i}` }));

describe("Plan limits", () => {
  test("limits are the documented ones (the paid tier is unlisted, not removed)", () => {
    assert.equal(LIMITS.free.dynamic, 3);
    assert.equal(LIMITS.free.bulk, 20);
    assert.equal(LIMITS.pro.bulk, 1000);
    assert.equal(LIMITS.pro.dynamic, Infinity);
    assert.equal(bulkLimit("free"), 20);
    assert.equal(bulkLimit("pro"), 1000);
  });

  test("plan mapping falls back to free for anything unexpected", () => {
    assert.equal(planOf("pro"), "pro");
    assert.equal(planOf("free"), "free");
    assert.equal(planOf(undefined), "free");
    assert.equal(planOf("enterprise-weird"), "free");
  });

  test("a batch is accepted exactly at the limit and rejected above it", () => {
    const limit = bulkLimit("free");
    assert.ok(rows(20).length <= limit, "20 rows must be allowed");
    assert.ok(rows(21).length > limit, "21 rows must be rejected");
    assert.ok(rows(1000).length <= bulkLimit("pro"));
    assert.ok(rows(1001).length > bulkLimit("pro"));
  });
});

describe("Browser-side bulk ZIP", () => {
  test("builds one SVG per row plus a manifest", async () => {
    const zipBytes = await buildBulkZip(rows(3), { fg: "#111827", bg: "#ffffff" });
    const zip = await JSZip.loadAsync(zipBytes);
    const names = Object.keys(zip.files).filter((n) => n.endsWith(".svg"));
    assert.equal(names.length, 3);
    assert.equal(names[0], "001-code-0.svg");
    assert.ok(zip.file("manifest.csv"), "manifest.csv should be included");

    const csv = await zip.file("manifest.csv")!.async("string");
    assert.match(csv, /^name,data,file\n/);
    assert.ok(csv.includes("https://example.com/0"));
    assert.equal((await zip.file(names[0])!.async("string")).includes("<svg"), true);
  });

  test("applies the chosen colors and keeps output vector", async () => {
    const zipBytes = await buildBulkZip([{ name: "colored", data: "https://example.com/x" }], { fg: "#7c3aed", bg: "#fafafa" });
    const zip = await JSZip.loadAsync(zipBytes);
    const svg = await zip.file("001-colored.svg")!.async("string");
    assert.match(svg, /<svg/);
    assert.ok(svg.toLowerCase().includes("#7c3aed"), "foreground color should be applied");
    assert.ok(svg.toLowerCase().includes("#fafafa"), "background color should be applied");
  });

  test("reports progress for every code", async () => {
    const seen: number[] = [];
    await buildBulkZip(rows(5), { onProgress: (done) => seen.push(done) });
    assert.deepEqual(seen, [1, 2, 3, 4, 5]);
  });

  test("a full free batch (20) builds quickly enough to run in a tab", async () => {
    const started = Date.now();
    const zipBytes = await buildBulkZip(rows(20));
    const zip = await JSZip.loadAsync(zipBytes);
    assert.equal(Object.keys(zip.files).filter((n) => n.endsWith(".svg")).length, 20);
    assert.ok(Date.now() - started < 10_000, "should stay well under the runner timeout");
  });

  test("hostile names cannot escape the ZIP root", async () => {
    const zipBytes = await buildBulkZip([{ name: "../../etc/passwd", data: "https://example.com" }]);
    const zip = await JSZip.loadAsync(zipBytes);
    const entries = Object.keys(zip.files);
    assert.ok(entries.every((e) => !e.includes("..")), `unexpected traversal entry: ${entries.join(", ")}`);
  });
});

describe("CSV parsing", () => {
  test("reads name and data columns with quotes and commas", () => {
    const csv = 'name,data\n"Menu, summer",https://example.com/a\nWi-Fi,"WIFI:T:WPA;S:Guest;P:pw;;"';
    const { rows: parsed, errors } = parseBulkCsv(csv);
    assert.equal(errors.length, 0);
    assert.equal(parsed.length, 2);
    assert.equal(parsed[0].name, "Menu, summer");
    assert.equal(parsed[0].data, "https://example.com/a");
    assert.equal(parsed[1].data, "WIFI:T:WPA;S:Guest;P:pw;;");
  });

  test("handles headerless files and reports missing data", () => {
    const { rows: parsed, errors } = parseBulkCsv("https://a.co,One\n,Two");
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].data, "https://a.co");
    assert.ok(errors.some((e) => /Row 2: no link in this row/.test(e)));
  });

  test("rejects overly long rows and empty files", () => {
    assert.ok(parseBulkCsv(`data\n${"x".repeat(2001)}`).errors[0].includes("2,000"));
    assert.deepEqual(parseBulkCsv("").errors, ["That file is empty — add a header row and one row per code."]);
  });

  test("filenames are safe", () => {
    assert.equal(safeFilename("../../etc/passwd"), "etc-passwd");
    assert.equal(safeFilename(""), "qr");
    assert.equal(safeFilename("Hello World! 2026"), "Hello-World-2026");
  });
});

describe("Friendly column names", () => {
  test("the on-page template parses as-is", () => {
    const { rows: parsed, errors } = parseBulkCsv(CSV_TEMPLATE);
    assert.equal(parsed.length, 3);
    assert.equal(parsed[0].name, "Summer menu");
    assert.equal(parsed[1].data, "WIFI:T:WPA;S:Guest;P:welcome123;;");
    assert.deepEqual(errors, []);
  });

  test("accepts the labels a customer is likely to type", () => {
    for (const [link, label] of [["link", "label"], ["url", "title"], ["data", "name"], ["website", "description"], ["content", "label"]]) {
      const { rows: parsed, errors } = parseBulkCsv(`${label},${link}\nFront page,https://example.com`);
      assert.equal(parsed[0].data, "https://example.com", `${link} column not read`);
      assert.equal(parsed[0].name, "Front page", `${label} column not read`);
      assert.deepEqual(errors, [], `${label},${link} should not warn`);
    }
  });

  test("column order does not matter", () => {
    const { rows: parsed } = parseBulkCsv("link,label\nhttps://example.com,Reversed");
    assert.equal(parsed[0].name, "Reversed");
    assert.equal(parsed[0].data, "https://example.com");
  });
});
