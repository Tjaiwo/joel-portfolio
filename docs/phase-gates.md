# Phase Performance & Quality Gates

Updated during the **Phase 2 (`feat/telemetry-rail-cmdk` @ `4e13140`)** close-out and **CW-2/CW-4 production merge (`main` @ `9cb7adc`, merging `perf/prod-tbt-diagnosis` @ `00959b8`)**.

> **CW-2 + CW-4 Merge Rationale:** CW-2a (`61d856e`, deferred `<Toaster />`, removing `@radix-ui/react-toast` from initial graph: `-18,529 B` gz), CW-2b (`e1f9633`, excluding 45 unused `src/components/ui/*.tsx` files from Tailwind v4 scan: `-6,158 B` gz CSS), and CW-4 (`00959b8`, limiting `/` `<Image priority>` to Card 0: image preloads `3 → 1`) were merged based on **transfer-size reduction (`-24,687 B` gzipped total)** and verified `/contact` inline validation + mobile card-fold checks — **not** TBT. Phase 1 verification confirmed [src/app/contact/page.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/contact/page.tsx#L1) renders validation errors inline (`command-palette.tsx:9,73` is the sole `toast()` caller) and Cards 1–2 sit below the `390×844` mobile fold (`top: 936 px` and `1,340 px`).

---

## Retired Metric: `elementRenderDelay < 300ms`

- **Audit source:** Lighthouse `lcp-breakdown-insight` subpart `elementRenderDelay`.
- **Why it is retired:**
  The `elementRenderDelay < 300ms` threshold successfully isolated and confirmed motion-wrapper regressions on above-the-fold LCP candidates — specifically the `ProjectCard` motion wrapper in [src/app/page.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/page.tsx#L26) (Cards 1–3 unwrapped in `c6d7fe9`) and `CaseStudyHero` scroll-opacity wrapper in [src/components/case-study/hero.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/case-study/hero.tsx#L19) (decoupled in `4e13140`).
- **Measured proof that motion delay is eliminated:**
  On `4e13140` preview mobile runs, **`obsFCP === obsLCP` on 6 of 7 runs**:
  - `/` (`home-1`, `home-2`, `home-3`): `obsFCP` `1,562 / 2,093 / 1,855 ms` vs `obsLCP` `1,562 / 2,239 / 1,855 ms` (gap: `0 / 146 / 0 ms`, median `0 ms`).
  - `/about` (`about-1`): `obsFCP` `1,572 ms` vs `obsLCP` `1,572 ms` (gap: `0 ms`).
  - `/projects/elin-group` (`elin-1`, `elin-2`, `elin-3`): `obsFCP` `3,783 / 2,325 / 1,957 ms` vs `obsLCP` `3,783 / 2,325 / 1,957 ms` (gap: `0 / 0 / 0 ms`, median `0 ms`).
- **Residual blocker outside motion's scope:**
  Because text/HTML LCP (`p.mt-6` on `/projects/elin-group`) has no image resource, Lighthouse computes `elementRenderDelay = obsLCP - TTFB = obsFCP - TTFB` (`1,213–3,120 ms`), attributing pre-FCP main-thread work (render-blocking `4c6db3a0c81c91d0.css` `~18 KB` + client hydration chunk `86d10f68de2d4a8f.js` `913–1,245 ms` CPU under throttled mobile emulation) to `elementRenderDelay`. That bottleneck cannot be solved by motion or font tweaks and requires converting routes to Server Components (Phase 3).

---

## Active Replacement Gates

### Gate G-LCP-1 — Element-Specific Render Delay (Replaces `elementRenderDelay < 300ms`)
- **Rule:** `obsLCP - obsFCP < 100 ms` on `/`, `/about`, and `/projects/elin-group`.
- **Purpose:** Confirms the LCP element paints on the first frame (zero post-FCP motion or JS hydration delay).
- **Preview `4e13140` Evidence:**
  - `/`: median **`0 ms`** (`0 / 146 / 0 ms`) — **PASS**
  - `/about`: **`0 ms`** — **PASS**
  - `/projects/elin-group`: median **`0 ms`** (`0 / 0 / 0 ms`) — **PASS**

### Gate G-LCP-2 — Throttled Observed LCP (Preview, Warm Cache)
- **Rule:** `obsLCP ≤ 2,500 ms` on preview `/` and `/about` under warm cache (`x-vercel-cache=PRERENDER`). `/projects/elin-group` is reported informationally (high simulated CPU variance on client-hydrated route makes median-of-3 noisy).
- **Preview `4e13140` Evidence:**
  - `/`: median **`1,855 ms`** (`1,562 / 2,239 / 1,855 ms`) — **PASS**
  - `/about`: **`1,572 ms`** — **PASS**
  - `/projects/elin-group`: median **`2,325 ms`** (`3,783 / 2,325 / 1,957 ms`) — **Informational**

### Gate G-LCP-3 — Production Measured LCP (Release Gate)
- **Rule:** Lighthouse mobile (Moto G Power, throttled, `3×` median) against `https://www.joelakinlosotu.xyz/` after production deploy: `LCP ≤ 2,500 ms` on `/`, `/about`, and one case study (`/projects/elin-group`).
- **Role:** Decides whether converting pages from Client Components (`"use client"`) to Server Components is an immediate Phase 3 priority.

### Gate G-TBT — Main-Thread Total Blocking Time (Distribution Gate)
- **Replaced threshold:** Retired `preview TBT ≤ 2,000 ms (median of 3)` due to wide sample-to-sample variance across 3-run batches (`1,026–2,056 ms` on `4e13140` preview; `1,442–3,414 ms` on `00959b8` preview; `1,892–3,012 ms` on `3df9e7b` prod).
- **Rule:** **Production TBT is recorded as a distribution, not gated on a single threshold.** The pass/fail target for Phase 3 (Server Components) is: production `/` TBT **p75 < 2,000 ms** with all 7 runs reported. If run-to-run spread (`max - min`) exceeds `1,000 ms`, increase to `10` runs.

### Gate G-A11Y — Accessibility (Unchanged)
- **Rule:** `axe-core` **`0` violations** across `/`, `/about`, `/contact`, and `/projects/elin-group` in both `dark` and `light` themes.
- **Preview `4e13140` / `00959b8` & Prod `/` Evidence:** **`0` violations** across all checked routes × themes — **PASS**.

---

## Phase 3 Production Baseline (`main` @ `9cb7adc`, `https://www.joelakinlosotu.xyz/`, `x-vercel-cache=PRERENDER`)

Measured sequentially via clean CDP sessions (throttled Moto G Power, `7×` on `/`, `7×` on `/about`, `5×` on `/projects/elin-group`):

| Route | Runs | TBT (`min / p25 / med / p75 / max`, IQR, spread) | `simLCP` (`min / med / p75 / max`) | `obsLCP` (`min / med / p75 / max`) | `obsFCP` Median | LCP Element + Bytes | `CLS` / `Perf` (med) |
|---|---:|---|---|---|---|---|---|
| **`/`** | `7` | **`700 / 936 / 1,042 / 1,137 / 1,214 ms`** (IQR `201`, spread `514`) · `[700, 1098, 1176, 1214, 832, 1042, 1039]` | `1,890 / 2,586 / 2,671 / 2,849 ms` · `[1890, 2586, 2849, 2713, 2452, 2439, 2628]` | `1,339 / 1,523 / 1,685 / 1,876 ms` · `[1523, 1499, 1876, 1339, 1683, 1440, 1686]` | `1,523 ms` (`[1523, 1499, 1543, 1339, 1683, 1440, 1686]`) | `img.lp-card-image` (`22,945 B` xfer med / `22,678 B` raw) | `0` (`0–0.0008`) / `73` (`70–81`) |
| **`/about`** | `7` | **`776 / 886 / 928 / 1,236 / 1,476 ms`** (IQR `350`, spread `700`) · `[925, 776, 1476, 1185, 928, 1287, 846]` | `2,484 / 2,649 / 2,760 / 2,959 ms` · `[2959, 2484, 2720, 2625, 2649, 2527, 2800]` | `1,503 / 1,627 / 1,712 / 1,863 ms` · `[1512, 1503, 1527, 1654, 1863, 1627, 1770]` | `1,604 ms` (`[1512, 1503, 1527, 1654, 1717, 1627, 1604]`) | `img.w-full` (`32,891 B` xfer / `32,632 B` raw) | `0` (`0–0.0008`) / `73` (`70–78`) |
| **`/projects/elin-group`** | `5` | **`1,261 / 1,353 / 1,857 / 2,025 / 2,040 ms`** (IQR `672`, spread `779`) · `[1857, 1353, 2025, 1261, 2040]` | `976 / 2,531 / 3,089 / 3,159 ms` · `[3089, 989, 976, 2531, 3159]` | `1,637 / 1,842 / 1,845 / 1,942 ms` · `[1845, 1637, 1942, 1842, 1729]` | `1,842 ms` (`[1845, 1637, 1942, 1842, 1729]`) | `header.relative > div.relative > div.flex > p.mt-6` (HTML text, `null` bytes) | `0.0008` (`0–0.0008`) / `70` (`64–74`) |
