# QR Art Studio

Artistic QR codes that are decoded and verified before download.

## Status
- Phase 1 (done): foundation, Prisma schema, input validation, plans config
- Phase 2 (done, untested): QR matrix with protected function patterns, fusion engine, decode validation + auto-retry, `/api/generate`, basic editor
- Next: auth, projects, storage, AI provider, gallery, dashboard, admin, exports (print sizes), Stripe

## Setup
```bash
npm install
cp .env.example .env      # fill DATABASE_URL and AUTH_SECRET
npx prisma migrate dev --name init
npm run test:qr           # runs real decode tests on the fusion pipeline
npm run dev
```

## How scan reliability is enforced
1. Data is encoded with Level H error correction.
2. Finder, timing, format, version and alignment modules are never altered.
3. Only data modules may be flipped toward the artwork, capped by an error-correction budget.
4. The SVG is rasterised and decoded at 1024/512/256/180 px; the text must match exactly.
5. On failure, artwork strength and underlay are reduced and it retries (max 5). Success is only reported if decoding succeeded.

## Deploy (Vercel)
Set env vars from `.env.example`, use a hosted PostgreSQL, build command `npm run build`, and run `npx prisma migrate deploy` against production.
