import sharp from "sharp";

/** Returns an n×n grid of brightness values in 0..1 sampled from the artwork. */
export async function sampleBrightness(
  image: Buffer, n: number, contrast: number, brightness: number,
): Promise<number[][]> {
  const { data } = await sharp(image)
    .rotate().resize(n, n, { fit: "cover" }).grayscale().raw()
    .toBuffer({ resolveWithObject: true });
  const grid: number[][] = [];
  for (let r = 0; r < n; r++) {
    const row: number[] = [];
    for (let c = 0; c < n; c++) {
      let v = data[r * n + c] / 255;
      v = (v - 0.5) * contrast + 0.5 + brightness * 0.5;
      row.push(Math.min(1, Math.max(0, v)));
    }
    grid.push(row);
  }
  return grid;
}
