import Link from "next/link";
export default function Home() {
  return (
    <section className="rounded-xl2 bg-white p-10 text-center shadow-sm">
      <h1 className="text-4xl font-bold">Turn any image into a QR code that scans</h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-600">Every result is decoded and verified before you download it.</p>
      <Link href="/create" className="mt-6 inline-block rounded-full bg-gradient-to-r from-brand-500 to-brand-blue px-6 py-3 font-medium text-white">Create New QR Art</Link>
    </section>
  );
}
