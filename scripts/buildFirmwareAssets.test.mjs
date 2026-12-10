import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { OUTPUT_PATH, WEB_ASSETS, buildFirmwareAssetsHeader } from "./buildFirmwareAssets.mjs";

test("firmware web_assets.h is up to date with web/ (run npm run build:firmware)", () => {
  assert.equal(readFileSync(OUTPUT_PATH, "utf8"), buildFirmwareAssetsHeader());
});

test("every module imported by the dashboard is embedded in the firmware", () => {
  const embedded = new Set(WEB_ASSETS.map((asset) => asset.file));
  for (const asset of WEB_ASSETS.filter((item) => item.file.endsWith(".mjs"))) {
    const source = readFileSync(new URL(`../web/${asset.file}`, import.meta.url), "utf8");
    for (const match of source.matchAll(/from\s+"\.\/([^"]+)"/g)) {
      assert.ok(embedded.has(match[1]), `${asset.file} imports ${match[1]}, which is not embedded`);
    }
  }
});

test("rejects files that would break the C++ raw string", () => {
  assert.throws(() => buildFirmwareAssetsHeader(() => 'x )SG_ASSET" y'), /delimiter/);
});
