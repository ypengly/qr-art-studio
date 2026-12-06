import QRCode from "qrcode";
import type { EcLevel } from "@/types/qr";

export interface QrMatrix {
  size: number;
  version: number;
  get: (r: number, c: number) => boolean;
  reserved: boolean[][];   // function patterns that must never be altered
}

function alignmentPositions(version: number, size: number): number[] {
  if (version === 1) return [];
  const n = Math.floor(version / 7) + 2;
  const step = version === 32 ? 26 : Math.ceil((size - 13) / (2 * n - 2)) * 2;
  const pos = [6];
  for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
  return pos;
}

export function buildMatrix(text: string, ec: EcLevel): QrMatrix {
  const qr = QRCode.create(text, { errorCorrectionLevel: ec });
  const size = qr.modules.size;
  const version = qr.version;
  const reserved = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const mark = (r0: number, c0: number, h: number, w: number) => {
    for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++)
      if (r >= 0 && c >= 0 && r < size && c < size) reserved[r][c] = true;
  };
  // finder patterns + separators + format info
  mark(0, 0, 9, 9); mark(0, size - 8, 9, 8); mark(size - 8, 0, 8, 9);
  // timing patterns
  mark(6, 0, 1, size); mark(0, 6, size, 1);
  // version info (v >= 7)
  if (version >= 7) { mark(0, size - 11, 6, 3); mark(size - 11, 0, 3, 6); }
  // alignment patterns
  const ap = alignmentPositions(version, size);
  for (const r of ap) for (const c of ap) {
    const inFinder = (r < 9 && c < 9) || (r < 9 && c > size - 10) || (r > size - 10 && c < 9);
    if (!inFinder) mark(r - 2, c - 2, 5, 5);
  }
  return { size, version, get: (r, c) => qr.modules.get(r, c) === 1, reserved };
}
