import sharp from "sharp";
import { renderFusion } from "./fusion";
import { sampleBrightness } from "@/lib/image-processing/brightness";
import { validateSvg, type ValidationReport } from "@/lib/validation/decode";
import { buildMatrix } from "./matrix";
import type { QrArtSettings } from "@/types/qr";

export interface PipelineResult {
  svg: string; png: Buffer; attempts: number; report: ValidationReport;
  flips: number; version: number; finalSettings: QrArtSettings;
}

/** Generate → decode → if it fails, reduce artwork, raise contrast, retry. Never fakes success. */
export async function generateQrArt(text: string, image: Buffer | null, input: QrArtSettings): Promise<PipelineResult> {
  let s = { ...input };
  const version = buildMatrix(text, s.errorCorrection).version;
  const total = (n: number) => n + s.quietZone * 2;
  const n = 17 + 4 * version;
  const grid = image ? await sampleBrightness(image, n, s.contrast, s.brightness) : null;
  const underlay = image
    ? `data:image/jpeg;base64,${(await sharp(image).rotate().resize(512, 512, { fit: "cover" }).jpeg({ quality: 70 }).toBuffer()).toString("base64")}`
    : undefined;
  void total;

  let last: { svg: string; report: ValidationReport; flips: number } | null = null;
  const maxAttempts = 5;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const r = renderFusion(text, grid, s, underlay);
    const report = await validateSvg(r.svg, text);
    last = { svg: r.svg, report, flips: r.flips };
    if (report.passed) {
      const png = await sharp(Buffer.from(r.svg)).png().toBuffer();
      return { svg: r.svg, png, attempts: attempt, report, flips: r.flips, version: r.version, finalSettings: s };
    }
    // Recovery steps
    s = {
      ...s,
      artworkStrength: s.artworkStrength * 0.6,
      underlayOpacity: s.underlayOpacity * 0.5,
      moduleShape: attempt >= 3 ? "square" : s.moduleShape,
      errorCorrection: "H",
    };
  }
  const png = await sharp(Buffer.from(last!.svg)).png().toBuffer();
  return { svg: last!.svg, png, attempts: maxAttempts, report: last!.report, flips: last!.flips, version, finalSettings: s };
}
