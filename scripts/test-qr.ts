import { generateQrArt } from "../lib/qr/pipeline";
import { DEFAULT_SETTINGS } from "../types/qr";
import sharp from "sharp";

(async () => {
  const img = await sharp({ create: { width: 400, height: 400, channels: 3, background: "#888" } })
    .composite([{ input: Buffer.from(`<svg width="400" height="400"><circle cx="200" cy="200" r="120" fill="#000"/></svg>`) }]).png().toBuffer();
  for (const text of ["https://example.com", "https://example.com/a/much/longer/path?with=query&and=more"]) {
    const r = await generateQrArt(text, img, DEFAULT_SETTINGS);
    console.log(text, "→ passed:", r.report.passed, "attempts:", r.attempts, "flips:", r.flips);
    if (!r.report.passed) process.exitCode = 1;
  }
})();
