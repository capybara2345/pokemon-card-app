/**
 * Build public/data/cards.json: the EN card list (id = serial such as "c1-001")
 * whose `image` export-cards-json.mjs attaches to each card for the EN view.
 *
 * Source: PocketDecks/pokemon-tcg-pocket-cards v5 (formerly
 * chase-manning/pokemon-tcg-pocket-cards, whose v4 is frozen and gone).
 *
 * A serial that v5 does not carry yet (a set just released) falls back to a
 * local image downloaded by scripts/download-en-images.mjs into
 * public/cards-en/{set}/{NNN}.webp, with its name/type/HP taken from
 * app/data/card_list_en.xlsx. Once v5 adds the set, v5 wins.
 */
import { existsSync, readdirSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const XLSX = require("xlsx");

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT_PATH = join(ROOT, "public", "data", "cards.json");
const LOCAL_EN_DIR = join(ROOT, "public", "cards-en");
const XLSX_EN = join(ROOT, "app", "data", "card_list_en.xlsx");
const V5_URL =
  "https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/refs/heads/main/data/v5/cards.min.json";

const isFullArt = (rarity) => /☆|♛|crown/i.test(String(rarity ?? ""));

function normalizeV5(card) {
  return {
    id: String(card.id ?? "").trim(),
    name: card.name ?? "",
    rarity: card.rarity ?? "",
    pack: card.pack ?? "",
    health: card.health == null ? "" : String(card.health),
    image: card.image ?? "",
    fullart: isFullArt(card.rarity) ? "Yes" : "No",
    ex: card.ex ? "Yes" : "No",
    artist: card.artist ?? "",
    type: card.type === "Pokémon" ? card.subtype ?? "" : card.type ?? "",
  };
}

function loadEnRowsBySerial() {
  const bySerial = new Map();
  if (!existsSync(XLSX_EN)) return bySerial;
  const wb = XLSX.readFile(XLSX_EN);
  for (const sheetName of wb.SheetNames) {
    for (const row of XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: "" })) {
      if (row.Serial) bySerial.set(String(row.Serial).trim(), row);
    }
  }
  return bySerial;
}

/** Local EN images for serials v5 lacks: public/cards-en/{set}/{NNN}.webp */
function localFallbackCards(knownIds) {
  if (!existsSync(LOCAL_EN_DIR)) return [];
  const enRows = loadEnRowsBySerial();
  const out = [];
  for (const set of readdirSync(LOCAL_EN_DIR)) {
    const dir = join(LOCAL_EN_DIR, set);
    for (const file of readdirSync(dir)) {
      const m = file.match(/^(\d{3})\.webp$/);
      if (!m) continue;
      const id = `${set}-${m[1]}`;
      if (knownIds.has(id)) continue;
      const row = enRows.get(id) ?? {};
      out.push({
        id,
        name: row.Name ?? "",
        rarity: "",
        pack: row.Expansion ?? "",
        health: row.HP ? String(row.HP) : "",
        image: `/cards-en/${set}/${m[1]}.webp`,
        fullart: "No",
        ex: /\bex$/i.test(String(row.Name ?? "")) ? "Yes" : "No",
        artist: "",
        type: row.Type ?? "",
      });
    }
  }
  return out;
}

async function main() {
  console.log(`Fetching ${V5_URL} ...`);
  const res = await fetch(V5_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch v5 cards: ${res.status} ${res.statusText}`);
  }

  const cards = await res.json();
  if (!Array.isArray(cards)) {
    throw new Error("v5 cards payload is not an array");
  }

  const normalized = cards.map(normalizeV5).filter((c) => c.id);
  const knownIds = new Set(normalized.map((c) => c.id));
  const fallback = localFallbackCards(knownIds);
  const all = [...normalized, ...fallback];

  writeFileSync(OUT_PATH, JSON.stringify(all, null, 2) + "\n", "utf-8");

  const bySet = {};
  for (const c of fallback) {
    const set = c.id.replace(/-\d+$/, "");
    bySet[set] = (bySet[set] ?? 0) + 1;
  }
  console.log(`Wrote ${all.length} cards to ${OUT_PATH}`);
  console.log(`  from v5: ${normalized.length} (with image: ${normalized.filter((c) => c.image).length})`);
  console.log(`  local EN fallback: ${fallback.length}`, bySet);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
