import { buildMatrix } from "./matrix";
import type { QrArtSettings } from "@/types/qr";

/**
 * Image Mask Fusion + Artistic Module Rendering.
 *
 * The encoded QR data is never altered. Only DATA modules (never finder, timing,
 * format, version or alignment modules) may be flipped, and only where the artwork
 * strongly disagrees with the module. The number of flips is capped well below the
 * error-correction budget so the code stays scannable.
 */
const FLIP_BUDGET: Record<string, number> = { L: 0.02, M: 0.05, Q: 0.08, H: 0.12 };

export interface FusionResult { svg: string; flips: number; dataModules: number; version: number }

export function renderFusion(
  text: string, brightness: number[][] | null, s: QrArtSettings,
  underlayDataUri?: string,
): FusionResult {
  const m = buildMatrix(text, s.errorCorrection);
  const total = m.size + s.quietZone * 2;
  const px = s.size / total;

  const modules: boolean[][] = Array.from({ length: m.size }, (_, r) =>
    Array.from({ length: m.size }, (_, c) => m.get(r, c)));

  let dataModules = 0;
  const candidates: { r: number; c: number; strength: number }[] = [];
  for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) {
    if (m.reserved[r][c]) continue;
    dataModules++;
    if (!brightness) continue;
    const wantDark = brightness[r][c] < 0.5;
    if (wantDark !== modules[r][c]) candidates.push({ r, c, strength: Math.abs(brightness[r][c] - 0.5) });
  }
  candidates.sort((a, b) => b.strength - a.strength);
  const maxFlips = Math.floor(dataModules * FLIP_BUDGET[s.errorCorrection] * s.artworkStrength);
  const flipped = candidates.slice(0, maxFlips);
  for (const f of flipped) modules[f.r][f.c] = !modules[f.r][f.c];

  const shape = (x: number, y: number, size: number, finder: boolean) => {
    if (finder || s.moduleShape === "square") return `<rect x="${x}" y="${y}" width="${size}" height="${size}"/>`;
    if (s.moduleShape === "circle") {
      const d = size * 0.9; const o = (size - d) / 2;
      return `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${d / 2}"/>`;
    }
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.3}"/>`;
  };

  let dark = "";
  for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) {
    if (!modules[r][c]) continue;
    dark += shape((c + s.quietZone) * px, (r + s.quietZone) * px, px, m.reserved[r][c]);
  }

  const underlay = underlayDataUri && s.underlayOpacity > 0
    ? `<image href="${underlayDataUri}" x="0" y="0" width="${s.size}" height="${s.size}" preserveAspectRatio="xMidYMid slice" opacity="${s.underlayOpacity}"/>
       <rect width="${s.size}" height="${s.size}" fill="${s.lightColor}" opacity="${1 - s.underlayOpacity * 0.5}" style="mix-blend-mode:normal"/>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s.size}" height="${s.size}" viewBox="0 0 ${s.size} ${s.size}">
<rect width="${s.size}" height="${s.size}" fill="${s.lightColor}"/>${underlay}
<g fill="${s.darkColor}">${dark}</g></svg>`;

  return { svg, flips: flipped.length, dataModules, version: m.version };
}
