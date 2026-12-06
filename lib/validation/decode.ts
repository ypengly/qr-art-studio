import sharp from "sharp";
import jsQR from "jsqr";

export interface DecodeAttempt { size: number; ok: boolean; matches: boolean; decoded?: string }
export interface ValidationReport {
  passed: boolean;           // true only if EVERY tested scale decoded to the exact original text
  successRate: number;       // actual fraction of successful decodes
  attempts: DecodeAttempt[];
}

async function decodeAt(svg: Buffer, size: number, expected: string): Promise<DecodeAttempt> {
  const { data, info } = await sharp(svg, { density: 144 })
    .resize(size, size).flatten({ background: "#ffffff" }).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const res = jsQR(new Uint8ClampedArray(data), info.width, info.height, { inversionAttempts: "attemptBoth" });
  return { size, ok: !!res, matches: !!res && res.data === expected, decoded: res?.data };
}

export async function validateSvg(
  svg: string, expected: string, scales = [1024, 512, 256, 180],
): Promise<ValidationReport> {
  const buf = Buffer.from(svg);
  const attempts: DecodeAttempt[] = [];
  for (const s of scales) attempts.push(await decodeAt(buf, s, expected));
  const good = attempts.filter((a) => a.matches).length;
  return { passed: good === attempts.length, successRate: good / attempts.length, attempts };
}
