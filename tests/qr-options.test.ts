/**
 * Regression tests for the QR renderer options.
 *
 * Context: the deployed site threw `TypeError: Cannot read properties of
 * undefined (reading 'hideBackgroundDots')` on every page that mounts a QR
 * preview. qr-code-styling merges its options with
 * `Object.assign({}, defaults, options)` and then reads
 * `options.imageOptions.hideBackgroundDots`. An explicitly passed
 * `imageOptions: undefined` wipes the default object, so the library ends up
 * reading a property of `undefined`. The fix is to only include the key when a
 * logo is actually present.
 *
 * These tests do not import the renderer (it is loaded lazily in the browser),
 * but they reproduce the exact merge the library performs, so the same class of
 * mistake fails here instead of in production.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { buildOptions } from "../src/lib/qr-options";
import { DEFAULT_STYLE, type QrStyle } from "../src/lib/qr-style";

/** The defaults the library merges under whatever we pass in. */
const LIBRARY_DEFAULTS = {
  width: 300,
  height: 300,
  type: "canvas",
  data: "",
  image: undefined,
  margin: 0,
  qrOptions: {},
  imageOptions: {
    saveAsBlob: true,
    hideBackgroundDots: true,
    imageSize: 0.4,
    crossOrigin: undefined,
    margin: 0,
  },
};

/** Mirrors `Object.assign({}, defaults, options)` inside qr-code-styling. */
// Loosely typed on purpose: the point is to read whatever the library would.
type Merged = { imageOptions: Record<string, unknown> } & Record<string, unknown>;

function mergeLikeLibrary(options: Record<string, unknown>): Merged {
  return Object.assign({}, LIBRARY_DEFAULTS, options) as Merged;
}

const withStyle = (patch: Partial<QrStyle>): QrStyle => ({ ...DEFAULT_STYLE, ...patch });

describe("QR renderer options — logo handling", () => {
  test("no logo: the imageOptions key is absent, not undefined", () => {
    const options = buildOptions("https://example.com", withStyle({ logo: null }), 320);
    assert.equal("imageOptions" in options, false, "an explicit undefined would crash the renderer");
  });

  test("no logo: library default survives the merge and renders", () => {
    const merged = mergeLikeLibrary(buildOptions("https://example.com", withStyle({ logo: null }), 320));
    // This is the exact read that used to throw.
    assert.equal(merged.imageOptions.hideBackgroundDots, true);
    assert.equal(merged.imageOptions.saveAsBlob, true);
  });

  test("logo: imageOptions is complete and points at the logo", () => {
    const logo = "data:image/png;base64,iVBORw0KGgo=";
    const options = buildOptions("https://example.com", withStyle({ logo, logoSize: 0.25, logoBg: true }), 400);
    const merged = mergeLikeLibrary(options);
    assert.equal(merged.imageOptions.image, logo);
    assert.equal(merged.imageOptions.hideBackgroundDots, true);
    assert.equal(merged.imageOptions.imageWidth, 100); // 400 * 0.25
    assert.equal(merged.imageOptions.imageHeight, 100);
    assert.equal(merged.imageOptions.margin, 6);
  });

  test("logo with logoBg off: no background dots are hidden around the logo", () => {
    const options = buildOptions("https://example.com", withStyle({ logo: "data:image/png;base64,x", logoBg: false }), 320);
    const merged = mergeLikeLibrary(options);
    assert.equal(merged.imageOptions.hideBackgroundDots, false);
    assert.equal(merged.imageOptions.margin, 0);
  });
});

describe("QR renderer options — core shape", () => {
  test("size, colours and error correction reach the renderer", () => {
    const options = buildOptions("hello", withStyle({ fg: "#123456", bg: "#ffffff", errorLevel: "H" }), 512);
    assert.equal(options.width, 512);
    assert.equal(options.height, 512);
    assert.equal(options.data, "hello");
    assert.equal(options.qrOptions.errorCorrectionLevel, "H");
    assert.deepEqual(options.dotsOptions.color, "#123456");
    assert.equal(options.backgroundOptions.color, "#ffffff");
  });

  test("gradient fills dots when enabled", () => {
    const options = buildOptions("x", withStyle({ gradient: true, gradFrom: "#111111", gradTo: "#222222" }), 300);
    assert.ok(options.dotsOptions.gradient);
    assert.equal(options.dotsOptions.gradient.colorStops[1].color, "#222222");
  });

  test("options stay a plain serialisable object (no class instances)", () => {
    const options = buildOptions("x", DEFAULT_STYLE, 300);
    assert.equal(JSON.parse(JSON.stringify(options)).data, "x");
  });
});

describe("QR renderer options — finder eye colours", () => {
  test("eye frame and eye ball colours reach the renderer independently", () => {
    const options = buildOptions("x", withStyle({ eyeColor: "#111111", eyeBallColor: "#222222" }), 300);
    assert.equal(options.cornersSquareOptions.color, "#111111");
    assert.equal(options.cornersDotOptions.color, "#222222");
  });

  test("styles saved before eyeBallColor existed fall back to the frame colour", () => {
    const options = buildOptions("x", withStyle({ eyeColor: "#333333", eyeBallColor: "" }), 300);
    assert.equal(options.cornersDotOptions.color, "#333333");
  });
});
