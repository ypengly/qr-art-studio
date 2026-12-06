import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "QR Art Studio", description: "Artistic QR codes that actually scan." };

const nav = [["Home", "/"], ["Create QR Art", "/create"], ["My Projects", "/projects"], ["Templates", "/templates"], ["Pricing", "/pricing"], ["Settings", "/settings"]];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-3 text-sm">
          <span className="bg-gradient-to-r from-brand-500 to-brand-blue bg-clip-text text-lg font-bold text-transparent">QR Art Studio</span>
          {nav.map(([l, h]) => <Link key={h} href={h} className="whitespace-nowrap text-slate-600 hover:text-brand-600">{l}</Link>)}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </body></html>
  );
}
