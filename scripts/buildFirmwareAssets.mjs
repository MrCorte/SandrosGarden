// Genera firmware/esp32-sandrosgarden/web_assets.h a partire dai file in web/,
// cosi' l'ESP32 puo' servire la dashboard senza filesystem separato.
// Uso: npm run build:firmware
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const webDir = join(rootDir, "web");
export const OUTPUT_PATH = join(rootDir, "firmware", "esp32-sandrosgarden", "web_assets.h");

export const WEB_ASSETS = Object.freeze([
  { file: "index.html", path: "/", contentType: "text/html; charset=utf-8" },
  { file: "styles.css", path: "/styles.css", contentType: "text/css; charset=utf-8" },
  { file: "app.mjs", path: "/app.mjs", contentType: "application/javascript; charset=utf-8" },
  { file: "apiContract.mjs", path: "/apiContract.mjs", contentType: "application/javascript; charset=utf-8" },
  { file: "cropCatalog.mjs", path: "/cropCatalog.mjs", contentType: "application/javascript; charset=utf-8" },
  { file: "esp32ApiClient.mjs", path: "/esp32ApiClient.mjs", contentType: "application/javascript; charset=utf-8" },
  { file: "gardenState.mjs", path: "/gardenState.mjs", contentType: "application/javascript; charset=utf-8" }
]);

const DELIMITER = "SG_ASSET";

export function buildFirmwareAssetsHeader(readText = (file) => readFileSync(join(webDir, file), "utf8")) {
  const lines = [
    "// File generato da scripts/buildFirmwareAssets.mjs: non modificarlo a mano.",
    "// Rigeneralo con `npm run build:firmware` dopo ogni modifica in web/.",
    "#pragma once",
    "",
    "#include <Arduino.h>",
    "",
    "struct WebAsset {",
    "  const char *path;",
    "  const char *contentType;",
    "  const char *body;",
    "};",
    ""
  ];

  WEB_ASSETS.forEach((asset, index) => {
    const body = readText(asset.file);
    if (body.includes(`)${DELIMITER}"`)) {
      throw new Error(`${asset.file} contains the raw string delimiter`);
    }
    lines.push(`static const char WEB_ASSET_${index}[] PROGMEM = R"${DELIMITER}(${body})${DELIMITER}";`, "");
  });

  lines.push("static const WebAsset WEB_ASSETS[] = {");
  WEB_ASSETS.forEach((asset, index) => {
    lines.push(`  {"${asset.path}", "${asset.contentType}", WEB_ASSET_${index}},`);
  });
  lines.push("};", "", "static const uint8_t WEB_ASSET_COUNT = sizeof(WEB_ASSETS) / sizeof(WebAsset);", "");

  return lines.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(OUTPUT_PATH, buildFirmwareAssetsHeader());
  console.log(`Scritto ${OUTPUT_PATH}`);
}
