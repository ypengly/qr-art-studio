"use client";
import { useState } from "react";
import { DEFAULT_SETTINGS, type QrArtSettings } from "@/types/qr";

type Result = { validated: boolean; png: string; svg: string; message: string; attempts: number; modulesAdjusted: number; report: { successRate: number; attempts: { size: number; matches: boolean }[] } };

export default function Editor() {
  const [url, setUrl] = useState("https://example.com");
  const [file, setFile] = useState<File | null>(null);
  const [s, setS] = useState<QrArtSettings>(DEFAULT_SETTINGS);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [res, setRes] = useState<Result | null>(null);

  async function generate() {
    setBusy(true); setErr(null); setRes(null);
    const fd = new FormData();
    fd.set("payload", JSON.stringify({ type: "url", url }));
    fd.set("settings", JSON.stringify(s));
    if (file) fd.set("image", file);
    const r = await fetch("/api/generate", { method: "POST", body: fd });
    const j = await r.json();
    if (!r.ok) setErr(j.error ?? "Failed"); else setRes(j);
    setBusy(false);
  }

  const slider = (k: keyof QrArtSettings, label: string, min: number, max: number, step: number) => (
    <label className="block text-sm">{label}: {String(s[k])}
      <input type="range" className="w-full" min={min} max={max} step={step} value={s[k] as number}
        onChange={(e) => setS({ ...s, [k]: Number(e.target.value) })} /></label>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr_280px]">
      <aside className="space-y-4 rounded-xl2 bg-white p-5 shadow-sm">
        <label className="block text-sm font-medium">Destination URL
          <input value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" /></label>
        <label className="block text-sm font-medium">Image (JPG, PNG, WebP)
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1 w-full text-sm" /></label>
        {slider("artworkStrength", "Artwork strength", 0, 1, 0.05)}
        {slider("contrast", "Contrast", 0.5, 2, 0.05)}
        {slider("brightness", "Brightness", -1, 1, 0.05)}
        {slider("underlayOpacity", "Artwork underlay", 0, 0.5, 0.05)}
        <select value={s.moduleShape} onChange={(e) => setS({ ...s, moduleShape: e.target.value as QrArtSettings["moduleShape"] })} className="w-full rounded-lg border px-3 py-2 text-sm">
          <option value="square">Square</option><option value="rounded">Rounded</option><option value="circle">Circle</option></select>
        <div className="flex gap-2 text-sm">
          <label>Dark <input type="color" value={s.darkColor} onChange={(e) => setS({ ...s, darkColor: e.target.value })} /></label>
          <label>Light <input type="color" value={s.lightColor} onChange={(e) => setS({ ...s, lightColor: e.target.value })} /></label>
        </div>
        <button onClick={generate} disabled={busy} className="w-full rounded-full bg-gradient-to-r from-brand-500 to-brand-blue py-3 font-medium text-white disabled:opacity-50">
          {busy ? "Generating & testing…" : "Generate"}</button>
      </aside>

      <section className="flex min-h-[420px] items-center justify-center rounded-xl2 bg-white p-5 shadow-sm">
        {err && <p className="text-red-600">{err}</p>}
        {res && <img src={res.png} alt="QR art" className="max-h-[560px] w-full max-w-[560px] object-contain" />}
        {!res && !err && <p className="text-slate-400">Your QR art preview appears here.</p>}
      </section>

      <aside className="space-y-3 rounded-xl2 bg-white p-5 text-sm shadow-sm">
        <h3 className="font-semibold">Scan validation</h3>
        {res ? (<>
          <p className={res.validated ? "text-green-600" : "text-red-600"}>{res.message}</p>
          <p>Attempts: {res.attempts} · Modules adjusted: {res.modulesAdjusted}</p>
          <ul>{res.report.attempts.map((a) => <li key={a.size}>{a.size}px: {a.matches ? "✓ decoded" : "✗ failed"}</li>)}</ul>
          <a download="qr-art.png" href={res.png} className="block rounded-full border py-2 text-center">Download PNG</a>
          <a download="qr-art.svg" href={`data:image/svg+xml;utf8,${encodeURIComponent(res.svg)}`} className="block rounded-full border py-2 text-center">Download SVG</a>
        </>) : <p className="text-slate-400">No results yet.</p>}
      </aside>
    </div>
  );
}
