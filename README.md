# 🎨 QR Art Studio

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Zod](https://img.shields.io/badge/Validation-Zod-3E67B1?style=for-the-badge)
![Decode Verified](https://img.shields.io/badge/Verified-Real_Decode-22C55E?style=for-the-badge)
![Level H](https://img.shields.io/badge/Error_Correction-Level_H-8B5CF6?style=for-the-badge)
![Auto Retry](https://img.shields.io/badge/Auto_Retry-Up_to_5-FFB454?style=for-the-badge)
![Phase 2](https://img.shields.io/badge/Phase-2_of_N-FFA500?style=for-the-badge)

**Artistic QR codes that are decoded and verified before download.**

*Fusion engine · Protected function patterns · Real decode tests · Auto-retry*

[🔒 Scan Reliability](#-how-scan-reliability-is-enforced) • [🚀 Setup](#-setup) • [📊 Status](#-status) • [🚢 Deploy](#-deploy-vercel) • [🧪 Testing](#-testing)

</div>

---

## 📖 Overview

**QR Art Studio** makes **artistic QR codes** — and **decodes them before you download** to prove they still work.

### Core Idea

> **Pretty is not enough.**
>
> **A QR code that doesn't scan is a picture, not a QR code.** **So every generated code is decoded and verified before the download button appears.**

### The Generation & Verification Flow

```mermaid
flowchart LR
    Input["📝 Input data"] --> Encode["🔢 Encode<br/><em>Level H error correction</em>"]
    Encode --> Matrix["🧮 Matrix<br/>protected function patterns"]
    Matrix --> Fusion["🎨 Fusion engine<br/>artwork merged into data modules"]
    Fusion --> Budget["⚖️ Error-correction budget<br/>limits how many modules can flip"]
    Budget --> Rasterize["🖼️ Rasterize<br/>1024 / 512 / 256 / 180 px"]
    Rasterize --> Decode["🔍 Decode<br/>verify exact text match"]
    Decode --> Pass{"Pass?"}
    Pass -->|✅ Yes| Download["⬇️ Download enabled"]
    Pass -->|❌ No| Retry["🔄 Reduce artwork + underlay<br/>retry (max 5)"]
    Retry --> Fusion

    style Input fill:#61DAFB,color:#000
    style Encode fill:#8B5CF6,color:#fff
    style Matrix fill:#FFB454,color:#000
    style Fusion fill:#FF6B6B,color:#fff
    style Budget fill:#FFD700,color:#000
    style Rasterize fill:#0EA5E9,color:#fff
    style Decode fill:#22C55E,color:#fff
    style Pass fill:#4CAF50,color:#fff
    style Download fill:#0f3460,color:#fff
    style Retry fill:#8B0000,color:#fff
```

---

## 📊 Status

> **What's built, what's untested, and what's next.**

<div align="center">

| Phase | Status |
|:-----:|:------:|
| **Phase 1 — Foundation** | ✅ **Done** — **Prisma schema · input validation · plans config** |
| **Phase 2 — Core Engine** | ✅ **Done, untested in production** — **QR matrix with protected function patterns · fusion engine · decode validation + auto-retry · `/api/generate` · basic editor** |
| **Next** | 🔜 **Auth · projects · storage · AI provider · gallery · dashboard · admin · exports (print sizes) · Stripe** |

</div>

> ⚠️ **Phase 2 is complete but has not been tested in a real deployment.**
>
> **Run `npm run test:qr` to verify the fusion pipeline against real decoders.**

---

## 🔒 How Scan Reliability Is Enforced

> **This is the heart of QR Art Studio.**
>
> **Five layers of protection, each verified before download.**

<div align="center">

| # | Protection | Implementation |
|:-:|:----------:|---------------|
| **1** | **🛡️ Level H Error Correction** | **Data is encoded with Level H** — **the highest error-correction level QR provides** |
| **2** | **🔒 Protected Function Patterns** | **Finder, timing, format, version, and alignment modules are NEVER altered** |
| **3** | **⚖️ Budgeted Data-Module Flips** | **Only data modules may be flipped toward the artwork** — **capped by an error-correction budget** |
| **4** | **🔍 Real Decode Verification** | **The SVG is rasterised and decoded at 1024, 512, 256, and 180 px** — **the text must match exactly** |
| **5** | **🔄 Auto-Retry** | **On failure, artwork strength and underlay are reduced and it retries** *(max 5)* — **success is only reported if decoding succeeded** |

</div>

### Why Four Resolutions?

> **A QR code that scans at 1024 px but fails at 180 px is not reliable.**
>
> **Testing at multiple sizes proves the code survives real-world scanning conditions** — **from a large poster to a small print on a business card.**

---

## 🚀 Setup

```bash
npm install
cp .env.example .env      # fill DATABASE_URL and AUTH_SECRET
npx prisma migrate dev --name init
npm run test:qr           # runs real decode tests on the fusion pipeline
npm run dev
```

> 💡 **`npm run test:qr` is the important one** — **it decodes the generated QR codes for real.**

---

## 🏗️ Architecture

### System Overview

```mermaid
flowchart TB
    subgraph CLIENT["🖥️ Client"]
        Editor["Basic editor"]
        Input["Input validation"]
    end

    subgraph API["⚙️ Next.js API Routes"]
        Generate["/api/generate"]
    end

    subgraph ENGINE["🧠 Fusion Engine"]
        Encode["Encode<br/>Level H"]
        Matrix["QR Matrix<br/>protected function patterns"]
        Fusion["Fusion<br/>artwork → data modules"]
        Budget["Error-correction budget"]
        Raster["Rasterize<br/>4 sizes"]
        Decode["Decode<br/>verify exact text"]
        Retry["Auto-retry<br/>reduce artwork + underlay"]
    end

    subgraph DATA["🗄️ Data"]
        Prisma["Prisma"]
        Postgres[("PostgreSQL")]
    end

    CLIENT --> API
    API --> ENGINE
    ENGINE --> DATA

    style CLIENT fill:#61DAFB,color:#000
    style API fill:#000,color:#fff
    style ENGINE fill:#8B5CF6,color:#fff
    style DATA fill:#316192,color:#fff
```

### Design Principles

<div align="center">

| Principle | Implementation |
|:---------:|---------------|
| **🔍 Verify, don't assume** | **Every generated QR code is decoded before download** — **the download button only appears on success** |
| **🔒 Protect the function patterns** | **Finder, timing, format, version, and alignment modules are never altered** — **they're what makes a QR code readable at all** |
| **⚖️ Budgeted artwork** | **Data modules can be flipped toward the artwork** — **but only up to an error-correction budget** |
| **🔄 Fail gracefully and retry** | **On decode failure, artwork strength and underlay are reduced** — **up to 5 retries** |
| **📐 Test at multiple resolutions** | **1024, 512, 256, and 180 px** — **proof the code survives real-world scanning** |
| **🚫 Honest about status** | **Phase 2 is done but untested** — **and the roadmap says so** |
| **🎨 Artistry with integrity** | **Beautiful QR codes are the goal** — **but never at the cost of scannability** |

</div>

---

## 🗺️ Roadmap

### ✅ Phase 1 — Foundation

- [x] Next.js 14 App Router foundation
- [x] TypeScript and Zod validation
- [x] Prisma schema
- [x] Plans configuration

### ✅ Phase 2 — Core Engine *(Done, untested in production)*

- [x] QR matrix generation with protected function patterns
- [x] Fusion engine for artistic QR codes
- [x] Level H error correction
- [x] Error-correction budget for data-module flips
- [x] Decode validation at 1024, 512, 256, and 180 px
- [x] Exact text-match verification
- [x] Auto-retry with reduced artwork strength and underlay (max 5)
- [x] `/api/generate` endpoint
- [x] Basic editor
- [x] `npm run test:qr` for real decode tests

### 🔜 Next

- [ ] **Authentication** — user accounts
- [ ] **Projects** — save and reopen QR art projects
- [ ] **Storage** — persist generated assets
- [ ] **AI provider** — for artwork generation
- [ ] **Gallery** — browse past creations
- [ ] **Dashboard** — user dashboard
- [ ] **Admin** — platform administration
- [ ] **Exports** — print sizes
- [ ] **Stripe** — paid plans

---

## 🚢 Deploy to Vercel

### Steps

1. **Set environment variables from `.env.example`**
2. **Use a hosted PostgreSQL** *(Neon, Supabase, Railway, or similar)*
3. **Build command:** `npm run build`
4. **Run migrations against production:**

```bash
npx prisma migrate deploy
```

---

## 🧪 Testing

```bash
npm run test:qr           # runs real decode tests on the fusion pipeline
```

### What It Proves

> **The fusion pipeline produces QR codes that decode correctly to the exact input text.**
>
> **Not a simulation — real decoding of real rasterised output.**

---

## 🤝 Contributing

Contributions are welcome. Please:

1. Fork the repository
2. **Never alter protected function patterns** — finder, timing, format, version, and alignment modules are sacred
3. **Never exceed the error-correction budget** for data-module flips
4. **Always verify by decoding** at all four resolutions — **never enable download without a successful decode**
5. **Preserve the auto-retry** — reducing artwork strength and underlay on failure
6. **Keep the status section honest** — mark a phase done only when it's tested
7. **Run `npm run test:qr`** before submitting
8. Submit a Pull Request

### Guidelines

- **Never skip the decode step** — an unverified QR code is a picture, not a QR code
- **Never claim a phase is tested** when it isn't
- **Never reduce the resolution test set** — all four sizes matter
- **Never break the exact-match requirement** — the decoded text must match the input exactly
- **Never present a stub as a feature**

---

## 📜 License

MIT — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- **QR code specifications** — for Level H error correction and the function patterns that make QR codes decodable
- **Every QR code that ever failed to scan** — this project exists because of you

---

<div align="center">

### 🎨 ART. ENCODE. DECODE. VERIFY.

**Artistic QR codes that are decoded and verified before download.**

**Level H error correction · Protected function patterns · Real decode verification · Auto-retry.**

<br>

> 🔍 **The download button only appears on success.**

<br>

⭐ If QR Art Studio made something beautiful *and* scannable, consider giving it a star.

<br>

[⬆ Back to Top](#-qr-art-studio)

</div>
