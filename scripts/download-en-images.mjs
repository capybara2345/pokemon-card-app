/**
 * Download EN card images from the Limitless TCG Pocket CDN into
 * public/cards-en/{set}/{NNN}.webp, for sets the PocketDecks v5 payload
 * (scripts/sync-cards-json.mjs) does not carry yet.
 *
 * sync-cards-json.mjs picks these files up as the `image` of any serial
 * missing from v5, so run it (and export:cards) afterwards.
 *
 * Usage: node scripts/download-en-images.mjs --set=C2 --end=88
 */
import fs from "fs";
import path from "path";

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];

const SET = arg("set");
const END = Number(arg("end"));
if (!SET || !END) {
  console.error("Usage: node scripts/download-en-images.mjs --set=C2 --end=88");
  process.exit(1);
}

const BASE_URL = `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/pocket/${SET}`;
const OUT_DIR = path.join("public", "cards-en", SET.toLowerCase());

const UA = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function downloadOne(n) {
  const url = `${BASE_URL}/${SET}_${String(n).padStart(3, "0")}_EN_SM.webp`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: UA });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1000) throw new Error(`too small (${buf.length} bytes) ${url}`);
      return buf;
    }
    if (res.status === 403 || res.status === 404) throw new Error(`${res.status} ${url}`);
    await sleep(400 * (attempt + 1));
  }
  throw new Error(`failed ${url}`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  let ok = 0;
  const failed = [];

  for (let n = 1; n <= END; n++) {
    const outPath = path.join(OUT_DIR, `${String(n).padStart(3, "0")}.webp`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
      ok++;
      continue;
    }
    process.stdout.write(`\r  ${SET} ${n}/${END}`.padEnd(24));
    try {
      fs.writeFileSync(outPath, await downloadOne(n));
      ok++;
    } catch (e) {
      failed.push({ n, error: String(e.message || e) });
    }
    await sleep(60);
  }

  console.log(`\nDone: ${ok} ok, ${failed.length} failed → ${OUT_DIR}`);
  if (failed.length) {
    console.log("Failed:", failed);
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
