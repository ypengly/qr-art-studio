import { NextResponse } from "next/server";
import { z } from "zod";
import { payloadSchema, payloadToString, settingsSchema, ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/validation/input";
import { generateQrArt } from "@/lib/qr/pipeline";
import { DEFAULT_SETTINGS } from "@/types/qr";

export const runtime = "nodejs";
export const maxDuration = 60;

// TODO(Phase 3): replace with Redis/Upstash rate limiting + auth + plan limits.
const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const now = Date.now(); const h = hits.get(ip);
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false; }
  return ++h.n > 10;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });

  try {
    const form = await req.formData();
    const payload = payloadSchema.parse(JSON.parse(String(form.get("payload") ?? "{}")));
    const settings = settingsSchema.parse({ ...DEFAULT_SETTINGS, ...JSON.parse(String(form.get("settings") ?? "{}")) });

    let image: Buffer | null = null;
    const file = form.get("image");
    if (file instanceof File && file.size > 0) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return NextResponse.json({ error: "Only JPG, PNG and WebP images are allowed." }, { status: 415 });
      if (file.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "Image is larger than 8 MB." }, { status: 413 });
      image = Buffer.from(await file.arrayBuffer());
    }

    const text = payloadToString(payload);
    const result = await generateQrArt(text, image, settings);

    return NextResponse.json({
      validated: result.report.passed,          // true only when real decoding succeeded
      report: result.report,
      attempts: result.attempts,
      qrVersion: result.version,
      modulesAdjusted: result.flips,
      png: `data:image/png;base64,${result.png.toString("base64")}`,
      svg: result.svg,
      message: result.report.passed ? "Scan test passed at all tested sizes." : "Could not produce a verified-scannable result. Lower the artwork strength or try a simpler image.",
    });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: "Invalid input", details: e.flatten() }, { status: 400 });
    console.error("generate failed", e);
    return NextResponse.json({ error: "Generation failed. Please try again." }, { status: 500 });
  }
}
