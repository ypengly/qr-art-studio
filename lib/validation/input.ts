import { z } from "zod";

const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");

export const payloadSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("url"), url: z.string().url().max(2000) }),
  z.object({ type: z.literal("text"), text: z.string().min(1).max(1000) }),
  z.object({ type: z.literal("email"), email: z.string().email(), subject: z.string().max(200).optional() }),
  z.object({ type: z.literal("phone"), phone: z.string().regex(/^\+?[0-9 ()-]{5,20}$/) }),
  z.object({ type: z.literal("wifi"), ssid: z.string().min(1).max(32), password: z.string().max(63).default(""),
    security: z.enum(["WPA", "WEP", "nopass"]).default("WPA") }),
  z.object({ type: z.literal("contact"), name: z.string().min(1).max(100), phone: z.string().max(30).optional(),
    email: z.string().email().optional(), org: z.string().max(100).optional() }),
]);
export type QrPayload = z.infer<typeof payloadSchema>;

export function payloadToString(p: QrPayload): string {
  switch (p.type) {
    case "url": return p.url;
    case "text": return p.text;
    case "email": return `mailto:${p.email}${p.subject ? `?subject=${encodeURIComponent(p.subject)}` : ""}`;
    case "phone": return `tel:${p.phone.replace(/[ ()-]/g, "")}`;
    case "wifi": return `WIFI:T:${p.security};S:${esc(p.ssid)};P:${esc(p.password)};;`;
    case "contact":
      return ["BEGIN:VCARD", "VERSION:3.0", `FN:${p.name}`, p.org && `ORG:${p.org}`,
        p.phone && `TEL:${p.phone}`, p.email && `EMAIL:${p.email}`, "END:VCARD"].filter(Boolean).join("\n");
  }
}

export const settingsSchema = z.object({
  size: z.number().int().min(512).max(4096),
  darkColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  lightColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  errorCorrection: z.enum(["L", "M", "Q", "H"]),
  moduleShape: z.enum(["square", "rounded", "circle"]),
  quietZone: z.number().int().min(4).max(10),
  artworkStrength: z.number().min(0).max(1),
  contrast: z.number().min(0.5).max(2),
  brightness: z.number().min(-1).max(1),
  underlayOpacity: z.number().min(0).max(0.5),
});

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
