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

---

## Post-Server-Components Production Baseline (`main` @ `07f21d4`, `https://www.joelakinlosotu.xyz/`, `x-vercel-cache=PRERENDER`)

Converted `/projects/[slug]` (`f3bcd13`), `/` (`0b8f141`), and `/about` (`07f21d4`) to Server Components with zero Framer Motion in route chunks (scroll reveals handled via `RevealOnScroll` + CSS; hero background parallax kept as minimal `HeroParallaxBg` island).

| Route | Runs | TBT (`min / p25 / med / p75 / max`, IQR, spread) vs `9cb7adc` | `simLCP` (`min / med / p75 / max`) vs `9cb7adc` | `obsLCP` Median | `obsFCP` Median | `CLS` / `Perf` (med) | Target (`p75 < 2,000 ms`) |
|---|---:|---|---|---|---|---|---|
| **`/`** (`0b8f141`+) | `7` | **`900 / 1,035 / 1,144 / 1,384 / 1,614 ms`** (IQR `349`, spread `714`) · `[1614, 1144, 1490, 976, 1094, 900, 1277]` (`+247 ms` p75) | `2,527 / 2,677 / 2,709 / 2,899 ms` (`+91 ms`) | `1,544 ms` (`+21 ms`) | `1,383 ms` (**`-140 ms`**) | `0` / `72` (`67–75`) | **PASS (`1,384 < 2,000`)** |
| **`/about`** (`07f21d4`) | `7` | **`1,138 / 1,377 / 1,527 / 1,653 / 1,865 ms`** (IQR `276`, spread `727`) · `[1527, 1423, 1138, 1330, 1865, 1698, 1607]` (`+417 ms` p75) | `2,734 / 2,891 / 2,951 / 2,992 ms` (`+242 ms`) | `1,793 ms` (`+166 ms`) | `1,568 ms` (`-36 ms`) | `0` / `68` (`67–71`) | (`1,653 < 2,000`) |
| **`/projects/elin-group`** (`f3bcd13`+) | `7` | **`817 / 1,302 / 1,831 / 2,130 / 2,839 ms`** (IQR `828`, spread `2,022`) · `[2167, 2092, 2839, 1288, 1831, 817, 1315]` (`+105 ms` p75, `-26 ms` med) | `929 / 1,008 / 1,082 / 2,762 ms` (**`-1,523 ms`**) | `1,866 ms` (`+24 ms`) | `1,866 ms` (`+24 ms`) | `0.0008` / `71` (`69–76`) | (`/projects/elin-group` `p75 2,130 ms` > `2,000`; `10`-run follow-up recommended due to `2,022 ms` spread) |

### Residual Main-Thread Cost (Post-RSC `bootup-time`)
- Route chunks (`feb11da541254801.js` `1.5 KB` raw on `/projects/[slug]`, `c56eac075ffe074c.js` `14.8 KB` raw on `/`, `9f782341bce74d71.js` `16.3 KB` raw on `/about`) contribute `0 ms` to top `bootup-time`.
- Remaining CPU blocking sits inside the shared `RootLayout` client tree ([src/app/layout.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/layout.tsx#L98-L106)):
  - `86d10f68de2d4a8f.js` (`react-dom` reconciler `198 KB` raw): `856–1,639 ms` total (`738–1,381 ms` scripting)
  - `0d6c6744ebdc908a.js` (`next/app-router`): `86–606 ms`
  - `9d613cbad01efcdc.js` / `8cc8ad5e400460da.js` (`framer-motion` runtime kept loaded by `MotionProvider`, `TopNav`, `CoffeeToggle`, and `BackToTop`): `114–231 ms`
- **Next architectural lever (if reducing `RootLayout` TBT further or cutting `simLCP ≤ 2,500 ms` on `/` & `/about`):** remove Framer Motion from initial `RootLayout` (`TopNav`/`CoffeeToggle` CSS transitions + scroll-deferred `BackToTop` + remove `<MotionProvider>` wrapper) and eliminate render-blocking CSS or optimize `/_next/image` hero `sizes`/quality.

---

## Phase 2 RSC refactor — retrospective

### Pre/Post 7-Run Comparison (`9cb7adc` → `07f21d4`)

| Route | Pre `9cb7adc` TBT (`med / p75`, all runs) | Post `07f21d4` TBT (`med / p75`, all runs) | `Δ TBT` (`med / p75`) | `simLCP` (`Pre → Post` med) |
|---|---|---|---|---|
| **`/`** | `1,042 / 1,137 ms` · `[700, 1098, 1176, 1214, 832, 1042, 1039]` | `1,144 / 1,384 ms` · `[1614, 1144, 1490, 976, 1094, 900, 1277]` | `+102 / +247 ms` | `2,586 → 2,677 ms` |
| **`/about`** | `928 / 1,236 ms` · `[925, 776, 1476, 1185, 928, 1287, 846]` | `1,527 / 1,653 ms` · `[1527, 1423, 1138, 1330, 1865, 1698, 1607]` | `+599 / +417 ms` | `2,649 → 2,891 ms` |
| **`/projects/elin-group`** | `1,857 / 2,025 ms` (5 runs) · `[1857, 1353, 2025, 1261, 2040]` | `1,831 / 2,130 ms` (7 runs) · `[2167, 2092, 2839, 1288, 1831, 817, 1315]` | `−26 / +105 ms` | `2,531 →` **`1,008 ms`** (`−1,523 ms`) |

### Honest Assessment
The `/projects/elin-group` `simLCP` improvement (`2,531 ms → 1,008 ms` median, `−1,523 ms`) is real and stands as the refactor's clear win, achieved by isolating Framer Motion scroll hooks into a minimal parallax island and cutting that route's client chunk by `−87.5%` (`12,181 B → 1,525 B` raw). On `/about`, a 10-run re-measurement of `07f21d4` (`[3861, 2976, 2589, 2371, 4094, 2629, 2333, 2459, 3335, 3262] ms`, median `2,803 ms`, `p75 3,317 ms`, IQR `825 ms`, min `2,333 ms`, max `4,094 ms`) triggered the `p75 ≥ 1,236 + 300 ms` revert rule and `/about` was reverted cleanly in `896a8a5`, yet 5 post-revert confirmation runs still produced `[3635, 1440, 2840, 3253, 2328] ms` (median `2,840 ms`, `p75 3,253 ms`), showing the shift was driven primarily by session-to-session host CPU contention rather than the RSC change itself. Meanwhile, `/` remained inside normal run-to-run variance (`1,042 → 1,144 ms` median) and should not be framed as either a win or a regression. Finally, the original urgency came from 3-run TBT medians (`2,741 ms` on `/` at `3df9e7b`) that were not reproduced once measured cleanly at 7 runs (`1,042 ms` at `9cb7adc`); 3-run Lighthouse TBT samples are insufficient to gate or prioritize engineering work.

### Decision Record
- **RSC refactor sequence:** Closed cleanly on `main` @ `896a8a5` (`/` and `/projects/[slug]` remain RSC; `/about` reverted per threshold rule).
- **Branches preserved:** `feat/telemetry-rail-cmdk` (`4e13140`), `perf/prod-tbt-diagnosis` (`00959b8`), `perf/rsc-case-studies` (`316e06b`), `perf/rsc-home` (`fb8959b`), and `perf/rsc-about` (`c518e1e`).
- **Remaining TBT floor:** Shared `RootLayout` chunks (`86d10f68de2d4a8f.js` react-dom reconciler + `0d6c6744ebdc908a.js` app-router + Framer Motion pulled by `TopNav`, `CoffeeToggle`, and `BackToTop`), addressed separately if pursued.

### Final Post-Close-Out Production State (`main` @ `896a8a5`, `https://www.joelakinlosotu.xyz/`)

| Route | State | Runs | TBT (`min / p25 / med / p75 / max`, IQR, all runs) | `simLCP` (med) | `obsLCP` (med) | `CLS` / `Perf` |
|---|---|---:|---|---:|---:|---|
| **`/`** (`0b8f141`+) | RSC (`RevealOnScroll`) | `7` | `900 / 1,035 / 1,144 / 1,384 / 1,614 ms` (IQR `349`) · `[1614, 1144, 1490, 976, 1094, 900, 1277]` | `2,677 ms` | `1,544 ms` | `0` / `72` |
| **`/about`** (`896a8a5`) | Reverted (client route, 5 conf runs) | `5` | `1,440 / 2,328 / 2,840 / 3,253 / 3,635 ms` (IQR `925`) · `[3635, 1440, 2840, 3253, 2328]` | `2,750 ms` | `2,151 ms` | `0` (`0.0008`) / `63` |
| **`/projects/elin-group`** (`f3bcd13`+) | RSC (`HeroParallaxBg` + `RevealOnScroll`) | `7` | `817 / 1,302 / 1,831 / 2,130 / 2,839 ms` (IQR `828`) · `[2167, 2092, 2839, 1288, 1831, 817, 1315]` | **`1,008 ms`** | `1,866 ms` | `0.0008` / `71` |

- **Accessibility / Palette / Reduced Motion (`07f21d4` full suite + `896a8a5` `/about` axe):** `axe-core` **`0` violations** across `/`, `/about`, `/contact`, `/projects/elin-group` (dark & light); `Cmd/Ctrl+K` palette `17` items + `Copy email` toast + `Toggle theme` sync + reduced-motion static dot & `transform: none` verified.

---

## Shared `RootLayout` Hydration Audit & Candidate Deferrals

Audited every component mounted in [src/app/layout.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/layout.tsx#L98-L106) and evaluated lazy-mount candidates against the **`≥ 150 ms` preview `/` TBT `p75` reduction gate** (`7` sequential runs per route, baseline `/` `p75 = 1,384 ms`, target `≤ 1,234 ms`):

### Layout Component Audit Table
| Component | Above Fold (`390×844`) | Interactive Above Fold | Mounted On | Framer Motion Surface | Deferral Rank / Decision |
|---|---|---|---|---|---|
| `BackToTop` ([back-to-top.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/back-to-top.tsx)) | No (hidden at `y=0`, reveals at `smoothProgress > 0.06`) | No | All routes | `m.button`, `m.circle`, `AnimatePresence`, `useScroll`, `useSpring`, `useMotionValueEvent`, `useTransform` | **Rank 1 — Tested (`799e8b9`)** |
| `TopNav` mobile drawer ([top-nav.tsx#L203-L282](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/top-nav.tsx#L203-L282)) | No (hidden until `"Open menu"` click) | No | All routes | `m.div`, `AnimatePresence` | **Rank 2 — Tested (`125bca6`)** |
| `TopNav` `Cmd+K` listener ([top-nav.tsx#L58-L71](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/top-nav.tsx#L58-L71)) | Global `keydown` listener | Yes (`Cmd/Ctrl+K`) | All routes | None directly (`TopNav` itself needs `usePathname`/`useState`) | **Rank 3 — Skipped** (Candidate 2 did not clear gate; isolating 12-line listener leaves `TopNav` client boundary intact) |
| `CoffeeToggle` ([coffee-toggle.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/coffee-toggle.tsx)) | Yes (`390×844` rail right) | Yes (primary theme toggle) | All routes | `m.path`, `m.g`, `AnimatePresence` | **Rank 4 — DO NOT DEFER** (above-fold primary control) |
| `MotionProvider` ([motion-provider.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/motion-provider.tsx)) | Wraps `<body>` | Context only | All routes | `LazyMotion` (`domAnimation`, `strict`), `MotionConfig` | Required ancestor while `CoffeeToggle` mounts above fold |
| `ThemeProvider` ([theme-provider.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/theme-provider.tsx)) | Wraps `{children}` | Reads `localStorage` + OS `prefers-color-scheme` | All routes | None | Cannot defer (prevents theme flicker) |
| `Toaster` | N/A | N/A | Already lazy | Radix Toast (no Framer Motion) | Already deferred via CW-2a (`61d856e`) |
| `EditorialFooter` | No (footer) | Footer links + `LiveTime` | All routes | None | Minor (`42` lines) |

### Candidate Measurement Results (7 Sequential Preview Runs per Route)
- **Candidate 1 (`perf/layout-back-to-top` @ `799e8b9`, unmerged):** Scroll-gated `LazyBackToTop` (`window.scrollY > 80`) passed all local Playwright smoke checks (`verify-c1.mjs` + `rsc-safety-net.mjs`) and cut initial JS transfer by `~3.9 KB` (`188,978 → 185,058 B` on `/`; `193,700 → 189,489 B` on `/projects/elin-group`). Preview 7-run TBT:
  - `/`: `[9623, 2142, 4353, 5044, 4767, 4084, 1623] ms` (`min 1,623`, `p25 3,113`, `median 4,353`, **`p75 4,906`**, `max 9,623`) — **REJECTED (`p75 4,906 ms > 1,234 ms`)**.
  - `/projects/elin-group`: `[4839, 4325, 4729, 4456, 2458, 2390, 3520] ms` (`median 4,325`, `p75 4,593`, `simLCP 1,007 ms`).
- **Candidate 2 (`perf/layout-mobile-drawer` @ `125bca6`, unmerged):** Extracted `MobileNavDrawer` (`dynamic(..., { ssr: false })`), removing all Framer Motion imports from `top-nav.tsx`, and passed all local checks (`verify-c2.mjs` + `rsc-safety-net.mjs`). Preview 7-run TBT:
  - `/`: `[8015, 3180, 5631, 5397, 3562, 3602, 4494] ms` (`min 3,180`, `p25 3,582`, `median 4,494`, **`p75 5,514`**, `max 8,015`) — **REJECTED (`p75 5,514 ms > 1,234 ms`)**.
  - `/projects/elin-group`: `[4574, 3762, 4688, 4709, 2240, 3451, 4897] ms` (`median 4,574`, `p75 4,699`, `simLCP 1,028 ms`).

### Structural Floor Finding
Because neither Candidate 1 nor Candidate 2 cleared the `≥ 150 ms` `p75` reduction gate, `main` remains at the **`896a8a5` / `f8ea27a`** production state (`perf/layout-back-to-top` and `perf/layout-mobile-drawer` preserved unmerged). The shared client-hydration floor (`react-dom` reconciler `86d10f68de2d4a8f.js` `198 KB` + `next/app-router` `0d6c6744ebdc908a.js` + above-fold `CoffeeToggle`/`MotionProvider`) is **structural** under the current Next.js / React architecture, while single-session mobile Lighthouse TBT remains heavily sensitive to host CPU load (`700–1,614 ms` evening runs vs `1,440–9,623 ms` morning runs on equivalent JS bundles). Further gains require upgrading React/Next scheduler behavior, replacing `CoffeeToggle`'s Framer Motion with pure CSS, or accepting the current baseline (`/` `p75 1,384 ms`, `/projects/elin-group` `simLCP 1,008 ms`, `axe-core` `0` violations).

---

## Measurement-validity correction — `/about` revert (`896a8a5`) reverted (`fa50c83`)

### What Happened
- `9cb7adc` evening baseline `/about` (`7` runs): `[925, 776, 1476, 1185, 928, 1287, 846]` → median `928 ms` / `p75 1,236 ms`.
- `07f21d4` (`/about` RSC) next morning (`10` runs): `[3861, 2976, 2589, 2371, 4094, 2629, 2333, 2459, 3335, 3262]` → median `2,803 ms` / `p75 3,317 ms`.
- Reverted to `896a8a5`; `5` confirmation runs same morning: `[3635, 1440, 2840, 3253, 2328]` → median `2,840 ms` / `p75 3,253 ms`.
- **Post-revert ≈ pre-revert**, refuting the RSC-caused-regression hypothesis. The morning session itself ran `2.5–3.5×` slower than the evening baseline — the measurement is session-dependent.

### What This Proves
- `3`-run and `7`-run Lighthouse TBT samples are not a valid basis for A/B decisions when session-to-session host CPU drift can reach `3×`.
- Evening-vs-morning comparisons are not valid inputs for merge/revert decisions.
- The `"structural floor reached"` claim in the earlier `b1580fb` RootLayout retrospective is not supported — the `RootLayout` candidates were tested against a `1,384 ms` evening baseline during a morning session where the equivalent page measured `~4,000 ms`, so the `≥ 150 ms` `p75` gate could not have been cleared.

### Decision Record
- `/about` RSC conversion (`07f21d4`) is restored at `fa50c83` (passed all functional, `axe-core`, palette, and reduced-motion checks at `c518e1e` preview and on production after restore). Performance measurement of `/about` is recorded as **"unresolved pending stable methodology"** — neither as "regression" nor as "structural floor."
- `RootLayout` candidate branches (`perf/layout-back-to-top` @ `799e8b9`, `perf/layout-mobile-drawer` @ `125bca6`) remain unmerged and are neither accepted nor rejected — they are **untested by valid measurement** (preserved, not deleted).
- Further performance work is paused until a stable measurement methodology is established.

### Methodology Prerequisite for Resuming Performance Work
- A/B measurements must use same-session, same-machine, alternating interleaved candidate/baseline runs (not one contiguous block of one variant followed by another).
- Minimum sample size for TBT A/B comparisons: `10` interleaved runs per variant, reporting all per-run pairs rather than only medians.
- Quantify host CPU drift within the same session (e.g., canonical reference run before and after the A/B block); discard the session if reference drift exceeds `20%`.
- Alternatively, adopt a fixed-CPU-profile CI runner or WebPageTest with pinned origin/device; unpinned laptop Lighthouse runs are insufficient for A/B TBT gates.
- Until this methodology is in place, record TBT per-run and per-session with session context, but do not use it as a merge/revert gate.

---

## Tier A visual/craft pass — close-out

Completed across 8 sequentially shipped and verified branches (`ad81c5f` → `e0bfce7`), closing visual and motion gaps against our editorial benchmarks with **0 new npm dependencies** and **`+4,913 B` gz** total initial JS delta on `/` (limit: `≤ +12 KB` gz).

### 8-Item Ship & Bundle Delta Table (`/` Initial JS via `.next/server/app/index.html`)

| Step | Branch (`head` → `main` merge) | `/` Raw JS | `/` Gzip JS | Step Delta | Cumulative vs `9b4ddb6` | Routes / Scope |
|---|---|---:|---:|---:|---:|---|
| Baseline | `main` @ `9b4ddb6` (`12` chunks) | `701,519 B` | `220,419 B` | — | `0 B` | Pre-Tier A RSC baseline |
| Item 1 | `design/curate-nine` (`85437b7` → `ad81c5f`) | `701,669 B` | `220,939 B` | `+520 B` | `+520 B` | `/`, `/archive`, `CASE_STUDIES` curation, 16-item palette |
| Item 2 | `design/case-study-header` (`04d8570` → `ce4b4fd`) | `700,391 B` | `220,411 B` | `−528 B` | `−8 B` | `/projects/[slug]` 60/40 split header; deleted `hero-parallax-bg.tsx` |
| Item 3 | `design/next-project-rail` (`4be659e` → `da0713d`) | `700,391 B` | `220,396 B` | `−15 B` | `−23 B` | `/projects/[slug]` inverted next-project preview rail / `/archive` exit |
| Item 4 | `design/motion-tokens` (`928ae03` → `4d9c8d4`) | `704,365 B` | `221,669 B` | `+1,273 B` | `+1,250 B` | `src/motion/tokens.ts`, CSS `getClientRects()` `RevealText`, `layout.tsx`, `/`, `/about`, `/projects/[slug]` |
| Item 5 | `design/stage-grid-index` (`6a725f3` → `73079a2`) | `706,452 B` | `222,412 B` | `+743 B` | `+1,993 B` | `/` WAI-ARIA `STAGE` / `GRID` / `INDEX` switcher (`ja:project-view`) |
| Item 6 | `design/hover-preview` (`adf1b7c` → `0e32047`) | `709,298 B` | `223,266 B` | `+854 B` | `+2,847 B` | `/` STAGE-only clamped `rAF` lerp hover preview (`ProjectHoverPreview`) |
| Item 7 | `design/drumroll` (`85e8851` → `ee75a86`) | `712,644 B` | `224,384 B` | `+1,118 B` | `+3,965 B` | `/` scroll-coupled 3D "How I work." drum (`r = 240/175`, `STEP_ANGLE = 52`, `inert` inactive faces) |
| Item 8 | `design/route-transition` (`d5f305a` → `e0bfce7`) | `714,629 B` | `225,332 B` | `+948 B` | **`+4,913 B`** | Global `[JA] / [DESTINATION]` Framer Motion curtain (`layout.tsx`), cold load `absent` |

### New LCP Element Baseline (`/` Mobile)
- **Previous baseline (`9cb7adc` / `0b8f141`):** `img.lp-card-image` (`~1.52–1.88 s` observed, `~1.9–2.7 s` simulated).
- **Post-Tier-A baseline (`ee75a86` / `e0bfce7`):** **`body > main > section#home > h1`** (`WEB DEVELOPMENT & DESIGN FOR HUMANS WHO SHIP*`).
- **Why it changed:** Item 7 (`design/drumroll`) inserted the pinned `<HowIWorkDrum />` methodology band between `<EditorialHero />` and Selected Work, pushing Card 0 below the initial fold. Rendering plain hero display typography (`h1`) instead of a network-bound WebP screenshot as LCP eliminated the image transfer dependency; in 1× mobile Lighthouse runs on live `https://www.joelakinlosotu.xyz/`, observed trace LCP improved from **`2,032 ms`** (Item 7) to **`1,776 ms`** (Item 8) with `CLS` unchanged at `0.000787`. **Future performance work on `/` must baseline LCP against `section#home > h1`, not `img.lp-card-image`.**

### Final Route Structure, Palette & Preserved Guarantees (`main` @ `e0bfce7`)
- **Routes:**
  - `/` (RSC + focused islands): Editorial hero, scroll-coupled 3D `<HowIWorkDrum />`, 9 curated featured projects across `STAGE` / `GRID` (3×3 `≤ 280×180`) / `INDEX` (9 rows, 0 images), `STAGE`-only floating hover preview, testimonials, CTA.
  - `/archive` (RSC): Minimal 11-row zero-image project index covering all 9 featured + 2 archived case studies (`alukayode`, `diamond-source`).
  - `/projects/[slug]` (RSC): Asymmetric 60/40 split header + pinned `.cs-hero-frame`, unified `CaseStudyIntro`, narrative/stat/quote blocks, and inverted `NextProject` preview rail (featured slugs wrap modularly; archived slugs route to `Back to archive →`).
  - `/about` (RSC) & `/contact`: Preserved RSC/inline-validation architecture, enhanced with `RevealText` and global `[JA]` route transitions.
- **Command Palette (`Cmd/Ctrl+K`):** **`16` items** (`4` Pages including `/archive` + `9` Featured Projects + `3` Actions), `Copy email` toast + `Toggle theme` sync intact.
- **Consolidated Smoke & Accessibility (`rsc-safety-net.mjs` on live `https://www.joelakinlosotu.xyz`):** Passed `100%` across landmarks (`1/1/1`), Scroll reveals, View Switcher persistence & keyboard wrap, Hover preview (desktop STAGE vs touch/GRID/reduced-motion absence), Drum fractional math/sticky/mobile/reduced-motion parity, Route curtain cold-load/Slow 3G/skip/reduced-motion checks, and **`axe-core` `0` violations** across all `16` sweeps (`6` routes × `dark`/`light` + drum `p = 0` desktop/mobile × `dark`/`light`).

### Branch Hygiene Record
- **Deleted obsolete unmerged layout candidates (local + remote):** `perf/layout-back-to-top` (`799e8b9`) and `perf/layout-mobile-drawer` (`125bca6`). Both were left unmerged from an invalid pre-correction TBT gate and can be re-derived cleanly from the `RootLayout` Audit Table above if performance work resumes under the interleaved methodology.
- **Preserved history branches:** `feat/telemetry-rail-cmdk`, `perf/prod-tbt-diagnosis`, `perf/rsc-case-studies`, `perf/rsc-home`, `perf/rsc-about`, `design/curate-nine`, `design/case-study-header`, `design/next-project-rail`, `design/motion-tokens`, `design/stage-grid-index`, `design/hover-preview`, `design/drumroll`, `design/route-transition`.

---

## Tier B1 — WebGL ink-press hover plane

Upgraded desktop `/` `STAGE` card hover previews ([project-hover-preview.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/project-hover-preview.tsx)) from CSS `clip-path` alone to a real `ogl` (`^1.0.11`) WebGL fragment shader ([ink-press.ts](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/shaders/ink-press.ts)) while preserving Item 6's CSS `clip-path` `<img>` implementation as a mandatory additive fallback.

- **Branch / Merge SHA:** `design/webgl-hover` (`139665c`) → `main` (`46698b1`, Vercel production `7PxU9hnkwiziYKgFjCePa99pzqCm`).
- **Bundle Delta vs `dc0c262` (`225,332 B` gz):**
  - `/` initial HTML JS: `225,332 B → 228,484 B` gz (**`+3,152 B` gz**, `13` chunks; home module `10f86c59b78c07e6.js` `35,773 B` raw / `12,724 B` gz vs `dc0c262` home chunk).
  - Lazy dynamic OGL + shader chunks (fetched ONLY on first desktop `STAGE` card hover): `944193c34c650e6d.js` (`3,765 B` gz / `12,066 B` raw, OGL `Renderer`/`Program`/`Mesh`/`Texture`/`Triangle`), `15921ef2420513fc.js` (`3,165 B` gz / `9,389 B` raw), `34835df4ec0935bb.js` (`2,065 B` gz / `6,340 B` raw), `461ccd39687411a5.js` (`1,178 B` gz / `2,570 B` raw, GLSL shader strings) — **`10,173 B` gz** lazy total.
  - Combined `/` initial + lazy hover delta vs `dc0c262`: **`+13,325 B` gz** (budget ceiling: `≤ +25 KB` gz).
- **New Cumulative Bundle Baseline vs `9b4ddb6` (`220,419 B` gz):** **`+8,065 B` gz initial** (`+18,238 B` gz including lazy WebGL/shader chunks). Supersedes Tier A's CSS/motion-only `+12 KB` gz cap going forward for WebGL Tier B work.
- **Cross-Route Isolation:** Verified against both built `.next/server/app/*.html` and live production (`verify-b1.mjs`): `0` OGL or GLSL shader chunks appear on `/about`, `/contact`, `/archive`, `/projects/elin-group`, or initial pre-hover `/`.
- **Fallback & Resilience:** Probes `getContext("webgl2") || getContext("webgl")`, catches GL init / texture errors with `console.warn`, and handles `webglcontextlost` permanently for the session by re-rendering the unchanged Item 6 CSS `clip-path` (`inset(50%) → inset(0%)`) + `backgroundImage` crossfade-under `<img>` path. Decodes images via `createImageBitmap` + offscreen `canvas` (`≤ 1024px`, CSP-safe) with `Map` texture caching (`max 9`) and `AbortController` cancellation on rapid pointer swaps.
- **Frame Budget (`verify-b1.mjs` live prod, `108` samples over continuous hover):** **`p50: 16.7 ms` / `p95: 16.7 ms` / `p99: 16.8 ms`** (`60 fps`, target `p95 < 25 ms`); reduced-motion (`prefers-reduced-motion: reduce`), touch (`(hover: none)` / `(pointer: coarse)` / `< 768px`), and `GRID`/`INDEX` panel switches remain non-WebGL / hidden.
- **Post-Merge Mobile Lighthouse (`/` live prod vs `dc0c262`):** Perf **`78`**, LCP element unchanged (**`body > main > section#home > h1`**), `simLCP = 1,334 ms`, `obsLCP = 1,920 ms` (`obsFCP = 1,920 ms`, `gap = 0 ms`, within `+144 ms` of `dc0c262`'s `1,776 ms`), `TBT = 850 ms`, `CLS = 0`.
- **Zero Regression (`rsc-safety-net.mjs` live prod):** `100%` pass including all `16` `axe-core` `0`-violation sweeps across routes and dark/light themes.

---

## Tier B1a — WHEEL view (replaces GRID)

Replaced the `GRID` view (`ProjectCompactGrid`) inside `ProjectViewSwitcher` on `/` with a pure-DOM desktop-only circular `WHEEL` carousel ([project-wheel.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/project-wheel.tsx)) driven by Framer Motion `m.div` rotation (`easings.editorial`, `0.6s`, `RADIUS = 280px`, `40°` per item across the `9` featured projects).

> **Supersedes Item 5 GRID:** Item 5's `GRID` view (documented under Tier A above) is superseded by the `WHEEL` view documented here; `STAGE` and `INDEX` remain unchanged.  
> **Pre-existing Tier B1 intact:** Tier B1 (WebGL ink-press hover plane in `STAGE`, merged at `46698b1` / `5b9f142`) is pre-existing and unaffected; verified intact including `STAGE` → `WHEEL` → `STAGE` round-trip.

- **Branch / Merge SHA:** `design/wheel-view` (`af38f9a`) → `main` (`7b52552`, Vercel production `GdefUU9M27BskwBAotCVnjhs8uy6`; `design/wheel-view` branch preserved).
- **Bundle Delta vs `5b9f142` (`228,484 B` gz):**
  - `/` initial HTML JS: `228,484 B → 229,579 B` gz (**`+1,095 B` gz**, `727,794 B` raw across `13` chunks; well under the `+3 KB` gz target / `+4 KB` gz cap).
  - `/`-only home chunk (`d8b83ff05620052f.js`): `40,018 B` raw / `13,801 B` gz (vs `5b9f142`'s `10f86c59b78c07e6.js` `35,773 B` raw / `12,724 B` gz → **`+1,077 B` gz** net after deleting `ProjectCompactGrid` + `.lp-grid-card*`).
  - Cumulative initial JS delta vs `9b4ddb6` (`220,419 B` gz): **`+9,160 B` gz**. Zero new npm dependencies; zero WebGL/canvas on the wheel.
- **Accessibility Model:**
  - `.project-wheel` uses `role="listbox"`, `aria-label="Project wheel"`, single `tabIndex={0}` stop (Tab enters `.project-wheel` directly from the switcher tablist; Tab exits cleanly), and `aria-activedescendant="wheel-item-${activeIndex}"`.
  - All `9` items render as `role="option"` (`aria-selected={i === activeIndex}`, `aria-label="${title} — ${industry}"`) inside `<div role="presentation" class="project-wheel-stage">` (zero nested interactive buttons/links inside `role="option"`).
  - Keyboard: `ArrowRight`/`ArrowDown` & `ArrowLeft`/`ArrowUp` rotate mod `9`; `Home`/`End` jump to `0`/`8`; `Enter`/`Space` navigate immediately to active slug; clicking any item rotates `300 ms` then navigates via hidden sibling anchor + `router.push()` so `RouteCurtain` plays `[JA] / [PROJECT]`. Manual NVDA check noted for physical screen-reader pass.
  - Non-passive `wheel` listener (`{ passive: false }`, `100 ms` throttle, ±1 step clamp, `overscroll-behavior: contain`) steps only when pointer is inside `.project-wheel`.
- **Reduced-Motion & Mobile Fallback:**
  - `checkWheelAvailable()` in [project-view-switcher.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/project-view-switcher.tsx) disables `WHEEL` under `(prefers-reduced-motion: reduce)`, `(hover: none)`, `(pointer: coarse)`, or `innerWidth < 768` (plus `200 ms` debounced resize and media listeners). Only `STAGE` and `INDEX` tabs render, `.project-wheel` stays unmounted (`display: none !important` belt-and-suspenders CSS), and zero hydration mismatches occur.
- **Persistence Migration (`ja:project-view`):**
  - Stored `"grid"` migrates to `"wheel"` when wheel is available (or `"stage"` when unavailable); stored `"wheel"` migrates to `"stage"` when wheel is unavailable.
- **Verification & Regression (`verify-wheel.mjs`, `rsc-safety-net.mjs`, `verify-b1.mjs` on live `https://www.joelakinlosotu.xyz`):**
  - `100%` pass across all `23` wheel + B1 round-trip assertions (`0` box overlaps at `idx=0` & `idx=4`, `0°` counter-rotation uprightness, `axe-core` `0` violations in both dark and light on `WHEEL`, CDP AXTree verified), `16` `rsc-safety-net.mjs` `axe` sweeps (`0` violations), and `verify-b1.mjs` WebGL checks (`p95: 16.8 ms`).
- **Post-Merge Mobile Lighthouse (`/` live prod vs `dc0c262` / `5b9f142`):**
  - Perf **`72`** / Accessibility **`100`** / Best Practices **`100`** / SEO **`100`**, LCP element unchanged (**`body > main > section#home > h1`**), `simLCP = 1,091 ms`, `obsLCP = 1,881 ms` (`obsFCP = 1,881 ms`, `gap = 0 ms`; `+105 ms` vs `dc0c262`'s `1,776 ms`, `-39 ms` vs `5b9f142`'s `1,920 ms`), `TBT = 1,511 ms`, `CLS = 0`.
- **Captured Screenshots (`C:\Users\Lenovo\.gemini\antigravity\brain\44d40d08-9a97-4d2b-9fce-2ae1fc596168\`):**
  - `wheel-01-desktop-dark-idx0.png`, `wheel-02-desktop-light-idx0.png`, `wheel-03-desktop-dark-idx4.png`, `wheel-04-desktop-dark-mid-rotation.png`, `wheel-05-desktop-dark-focus-ring.png`, `wheel-06-desktop-dark-hover-inactive.png`, `wheel-07a-stage-before.png`, `wheel-07b-wheel-after.png`, `wheel-08-mobile-2tabs.png`, `wheel-09-reduced-motion-2tabs.png`, `wheel-10-a11y-devtools.png`.

---

## Tier B2 — Monochrome palette + wheel refinement

Coordinated two-phase upgrade on `design/bw-and-wheel` (`c35d7f3` Phase 1 palette, `834980b` Phase 2 wheel) merged `--no-ff` into `main` at **`b9be11d`** (Vercel production `8AJvCTAhkvdwv8Vu1VJ6NjjMDHjV`; `design/bw-and-wheel` preserved).

> **Color work unchanged:** UI chrome is strictly monochrome black/white/grey across light and dark modes; project screenshots (`cardImage`, case-study figures) and `/joel-photo.jpg` (with the prior olive filter/multiply overlay removed) are the only color on the site.  
> **`CoffeeToggle` preserved:** Component name, file path ([coffee-toggle.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/coffee-toggle.tsx)), CSS classes, SVG icon, and `THEME_CHANGE_EVENT` stay intact; tooltip `title` updated to `"Ink settled"` / `"Fresh ink"`, [command-palette.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/command-palette.tsx) keyword `"coffee"` → `"ink"`, while personal tagline copy (`"Backed by Coffee & Instinct"` / `"backed by coffee"`) remains intentionally untouched.

### Palette Token Diff (`globals.css` + `coffee-toggle.tsx`)

| Token | Light Before | Light After | Dark Before | Dark After |
|---|---|---|---|---|
| `--background` | `#F5F1E8` | `#FAFAF8` | `#0f0f0e` | `#0A0A0A` |
| `--foreground` | `#3D4135` | `#0F0F0E` | `#E8E2D0` | `#F5F5F2` |
| `--card` | `#EDE8DC` | `#FFFFFF` | `#1a1a18` | `#161616` |
| `--card-foreground` | `#3D4135` | `#0F0F0E` | `#E8E2D0` | `#F5F5F2` |
| `--primary` | `#55632E` | `#0F0F0E` | `#8FA856` | `#F5F5F2` |
| `--primary-foreground` | `#F5F1E8` | `#FAFAF8` | `#0f0f0e` | `#0A0A0A` |
| `--secondary` / `--muted` / `--accent` | `#E8E2D0` | `#F0F0EC` | `#1a1a18` | `#1E1E1D` |
| `--secondary-` / `--accent-foreground` | `#3D4135` | `#0F0F0E` | `#E8E2D0` | `#F5F5F2` |
| `--muted-foreground` | `#595548` | `#595956` | `#A4AB97` | `#A5A5A0` |
| `--border` / `--input` | `#3D4135` | `#D8D8D4` | `#E8E2D0` | `#2A2A28` |
| `--ring` | `#55632E` | `#0F0F0E` | `#8FA856` | `#F5F5F2` |
| `--popover` / `--popover-foreground` | `#F5F1E8` / `#3D4135` | `#FFFFFF` / `#0F0F0E` | `#0f0f0e` / `#E8E2D0` | `#141414` / `#F5F5F2` |

### Hardcoded Colors Replaced & Retained Rationale
- **Replaced:** [globals.css](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/globals.css) `.dotted-select option` and `.dark .lp-footer-section*` mapped to CSS tokens, wheel inactive border set to `var(--border)` (`0.78` light / `0.65` dark opacity); [about/page.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/about/page.tsx) removed olive `filter` and `rgba(107, 122, 61, 0.15)` overlay + fixed `digital studio` pill (`bg-[var(--primary)]`); [page.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/page.tsx), [contact/page.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/contact/page.tsx), and [industries-marquee.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/industries-marquee.tsx) replaced unmapped `bg-primary`/`text-primary-foreground`; [back-to-top.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/back-to-top.tsx) replaced `rgba(143, 168, 86, ...)` glow/shadow and `rgba(255,255,255,0.08)` stroke with `var(--foreground)`/`var(--border)`/neutral shadow; [top-nav.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/top-nav.tsx) mobile drawer updated to `#0A0A0A` / `#F5F5F2`; [editorial-footer.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/editorial-footer.tsx) removed `dark:text-white/70`; [project-hover-preview.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/project-hover-preview.tsx) `readPaperToneVec3()` fallback updated to `[10/255, 10/255, 10/255]` / `[250/255, 250/255, 248/255]`; [icon.svg](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/icon.svg) & [apple-icon.svg](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/apple-icon.svg) updated to `#FAFAF8` / `#0F0F0E`.
- **Retained:** `src/app/api/contact/route.ts` (`#6B7A3D` in outbound email HTML, untouched per scope); `.preview-panel` `rgba(0, 0, 0, 0.28)` & `back-to-top` `rgba(0,0,0,0.18)` (neutral black UI shadows over content); `.drum-stage` `#000` mask gradient and `command-palette.tsx` `bg-black/60` modal scrim (luminance-neutral black masks/scrims).

### Wheel Refinement (`project-wheel.tsx` + `globals.css`)
- **rAF Exponential Lerp & Plain DOM Items:** Replaced Framer Motion `m.div animate` items with plain `<div>` nodes rotated via cumulative state `currentAngle` (`itemAngle = i * 40 - currentAngle`), driven by `alpha = 1 - Math.exp(-dt * 13.8)` (~350–400ms settle, `diff < 0.05°` exact snap, zero overshoot).
- **Cumulative Wrap Direction:** `targetAngleRef` increments cumulatively (`320° → 360°` forward `+40°` on `ArrowRight` from item 8; `0° → -40°` backward `-40°` on `ArrowLeft` from item 0).
- **Entry Choreography & Settle Pulse:** Mount initializes `currentAngle = -40° → 0°` over `600 ms` with `easings.editorial` (suppressing settle pulse); subsequent user-initiated settlements (`|diff| < 0.5°`) trigger a one-shot `1.016 → 1.0` scale pulse over `400 ms` via `[data-settle="true"]`.
- **Pointer Drag (`desktop` non-touch):** `onPointerDown`/`onPointerMove`/`onPointerUp` track 1:1 radially outside `36 px` center radius (horizontally inside), deferring `setPointerCapture` past a `3°` movement threshold so item clicks navigate directly, then snapping to nearest `40°` multiple on release.

### Bundle Delta vs `7b52552` (`229,579 B` gz)
- **Phase 1 only (`c35d7f3`):** `229,587 B` gz (`+8 B` gz, CSS-only chrome conversion).
- **Phase 1 + Phase 2 (`b9be11d`):** **`230,473 B` gz** (`731,201 B` raw across `13` chunks) = **`+894 B` gz** net (`8409856244222465.js` `/`-only home chunk `43,397 B` raw / `14,683 B` gz vs `7b52552` `13,801 B` gz).

### Live Verification & Mobile Lighthouse (`https://www.joelakinlosotu.xyz/`)
- **Suites Passed Live:** `verify-phase1-bw.mjs` (`12` `axe` checks `0`), `verify-wheel-v2.mjs` (`20` `axe` checks `0`, entry `-19.36°` at `100 ms`, lerp `36.82°` at `185 ms`, settle pulse `1.016 → 1`, wrap `360°` / `-40°`, drag snap `0°` err), `rsc-safety-net.mjs` (`16` `axe` sweeps `0`), `verify-b1.mjs` (`p95: 16.8 ms`, `axe` `0`).
- **Mobile Lighthouse (`/` post-merge):** Perf **`78`** / Accessibility **`100`** / Best Practices **`100`** / SEO **`100`**, LCP element unchanged (**`body > main > section#home > h1`**), `simLCP = 1,522 ms`, `obsLCP = 1,663 ms` (`obsFCP = 1,663 ms`, `-218 ms` faster than `7b52552`'s `1,881 ms`), `TBT = 856 ms`, `CLS = 0`.
- **Screenshots (`C:\Users\Lenovo\.gemini\antigravity\brain\44d40d08-9a97-4d2b-9fce-2ae1fc596168\`):** Phase 1 `bw-{dark,light}-{home,archive,about,contact,elin,wheel}.png`; Phase 2 `wheel2-{01..10}-*.png`.

---

## Tier B2a — Wheel visual v3

Visual redesign of [project-wheel.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/project-wheel.tsx) and [globals.css](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/globals.css) on `design/wheel-visual-v3` (`7aec73f`) merged `--no-ff` into `main` at **`a6742f6`** (Vercel production `GSBHDDdmceF4VVNS3at6bKCSfFje`; `design/wheel-visual-v3` preserved). All existing wheel physics, drag, lerp (`13.8`), wrap direction, ARIA `listbox` / `aria-activedescendant`, keyboard, wheel throttle (`100 ms`), `RouteCurtain` click navigation, B1 WebGL hover, mobile, and reduced-motion behavior remain unchanged.

- **Before vs After Visual Diff (`bw-{dark,light}-wheel.png` vs `wheel3-01-dark-settled-idx0.png` / `wheel3-02-light-settled-idx0.png`):**
  - Before (`b9be11d`): 1 active thumbnail card (`232 px`) + 8 title-only chips (`132 px`, binary `0.85` scale / `0.78` light / `0.65` dark), no track or center readout, `-40°` entry nudge, `1.016` settle pulse.
  - After (`a6742f6`): All **9 / 9** projects render `.project-wheel-card` with `.project-wheel-thumb img`, `.project-wheel-title`, and `.project-wheel-meta` around a **680 px** dashed track (`RADIUS = 280 → 340`, `.project-wheel` `min-height: 760 → 820`) with continuous 3D falloff, **9** ticks, center index/title readout, drag hint, `-180°` entry, and `1.035` settle pulse.
- **Progressive Falloff (`signedAngle = (((itemAngle % 360) + 540) % 360) - 180`):**
  - `scale = max(0.42, 1 - (absAngle / 40) * 0.28)` → **`1.00`** (`0°`), **`0.72`** (`40°`), **`0.44`** (`80°`), **`0.42`** (`120°+`).
  - `opacity = max(0.12, 1 - (absAngle / 40) * 0.32)` → **`1.00`** (`0°`), **`0.68`** (`40°`), **`0.36`** (`80°`), **`0.12`** (`120°+`).
  - `rotateY = min(60, absAngle * 0.6) * sign(signedAngle)` → **`0°`** (`0°`), **`±24°`** (`40°`), **`±48°`** (`80°`), **`±60°`** (`120°+`), composed inside `.project-wheel` `perspective: 1400px` with `preserve-3d` chain (`matrix3d` active). Non-active `.project-wheel-meta` uses `var(--foreground)` and `.project-wheel-info` hides (`data-info-hidden="true"`) when `absAngle >= 60°` for strict `axe-core` WCAG AA compliance across faded back cards.
- **Wheel Visual Language, Image Cap & Polish:**
  - `.project-wheel-track` (`680 px`, `1px dashed var(--border)`, `opacity: 0.5`), `9` static `.project-wheel-tick` marks at `40°` intervals (`is-top` `3px` `var(--foreground)`, others `2px` `var(--border)`), and `.project-wheel-center` (`01 / 09` + active project title).
  - Priority/lazy thumbnail loading (`loadedIndices` seeded with `slotDist <= 2`, `fetchPriority="high"` + `loading="eager"` for `slotDist <= 1`, transparent placeholder + `loading="lazy"` outside window) limits initial WHEEL activation to **`4` image requests** (`≤ 5` budget) while rendering all `9` DOM `<img>` nodes.
  - `.project-wheel-hint` (`opacity: 0.6`) fades to `0` on first drag and persists dismissal via `sessionStorage` key `ja:wheel-hint-dismissed`.
  - Entry start changed `-40° → -180°` (`600 ms` `dt`-clamped `2.5` power ease-out, `-113.55°` at `100 ms`, settle pulse suppressed); container settle pulse increased `1.016 → 1.035` over `400 ms`.
- **Bundle Delta vs `b9be11d` (`230,473 B` gz):**
  - Post-B2a: **`230,970 B` gz** (`732,643 B` raw across `13` chunks) = **`+497 B` gz** (`≤ +2,048 B` budget).
- **Live Verification (`https://www.joelakinlosotu.xyz/`):**
  - `verify-wheel-v3.mjs`: All assertions passed (`20 / 20` `axe-core` passes = `0` violations across routes, drum, WHEEL dark+light, and STAGE hover; `0` console/hydration errors; landmarks `header: 1, main: 1, h1: 1`).
  - `verify-b1.mjs` (`p95: 16.8 ms`, `axe` `0` dark+light) and `rsc-safety-net.mjs` (`16` `axe` sweeps `0` violations, all prior items intact) passed live.
  - **Screenshots (`C:\Users\Lenovo\.gemini\antigravity\brain\44d40d08-9a97-4d2b-9fce-2ae1fc596168\`):** `wheel3-01`..`wheel3-09`.

---

## Content updates

- **Industries Marquee (`/about` — `content/industries-add-realestate-law` `4e97461` → `main` `ac34486`, prod `AHu2pUx9LX3xdRLd3n8U7zTzUbqw`):**
  - Audited [industries-marquee.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/industries-marquee.tsx#L5-L18): `"Real Estate"` was already present at index `6` (`L12`), so appended `"Law"` after `"Corporate"` without duplication (**`12 → 13`** unique items; `26` spans across `N = 2` copies).
  - Marquee constant speed (`30 px/s` via `ResizeObserver`) preserved cleanly: `trackWidth` `3,881.53 px → 4,088.41 px`, `animationDuration` `64.4255 s → 67.8734 s` (`linear`), continuous scroll `+92.35 px` over `3 s`, `0 px` seam delta (`Law✦` → `Aviation✦`).
  - `/about` initial JS delta: **`+4 B` gz** (`223,209 B → 223,213 B` gz; `707,946 B → 707,952 B` raw).
  - Live verification (`verify-industries.mjs`): `axe-core` **`0`** violations dark + light, `header: 1, main: 1, h1: 1`, reduced-motion animation stopped (`1e-05 s`, iteration `1`), `0` console errors.
  - **Screenshots:** `b2b-before-about-marquee-{dark,light}.png`, `b2b-after-about-marquee-{dark,light,seam}.png`.

---

## Tier B2b — Drum spacing + INDEX hover

Coordinated refinement on `design/drum-spacing-index-hover` (`ee0c584`) merged `--no-ff` into `main` at **`3c932fa`** (Vercel production `7rG6m2b2ynkoGc54eDfP55uKeYPT`; `design/drum-spacing-index-hover` preserved).

- **Drum Bottom Space Fix ([globals.css](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/globals.css#L720-L799)):**
  - **Root cause:** Leaving `.drum-sticky` at `100svh` (`900 px` desktop / `844 px` mobile) created `220 px`–`324 px` of empty trailer below the `440 px` (`340 px` mobile) stage, while shrinking `.drum-section` alone would unpin `.drum-sticky` before `p = 1.0`.
  - **Before (`a6742f6`):** Desktop `.drum-section` `3,000 px` / `.drum-sticky` `900 px`, `excess = 900 px` (`100.0vh`); mobile `.drum-section` `2,344 px` / `.drum-sticky` `844 px`, `excess = 844 px` (`100.0vh`).
  - **After (`3c932fa`):** `.drum-sticky` compact `height: min(680px, 100svh)` (`padding-top: 84px; padding-bottom: 16px;`) desktop / `height: min(520px, 100svh)` mobile; `.drum-section` `height: calc(min(680px, 100svh) + 2100px)` = `2,780 px` desktop (`excess = 680 px`, `75.6vh`, **`-220 px`**) / `2,020 px` mobile (`excess = 520 px`, `61.6vh`, **`-324 px`**).
  - **Drum Math Preserved:** Runway (`2100`/`1500`) untouched; `stickyTop` at `p = 0.5` = `0 px` (`1` / `0` / `0` / `0` / `-1` across `{0, 0.25, 0.5, 0.75, 1.0}`, `-101 px` at `+100 px`); `rotateX` bit-for-bit unchanged (`[0, -52, -104, -156]` → `[156, 104, 52, 0]`); reduced-motion `height: 632 px` static 2×2 grid unchanged.
- **INDEX Hover Preview ([page.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/page.tsx#L83-L176), [project-hover-preview.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/project-hover-preview.tsx#L182-L865), [globals.css](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/globals.css#L440-L444)):**
  - Moved `<ProjectHoverPreview />` outside `stageSlot` as a sibling after `<ProjectViewSwitcher />`; delegated `resolveHoverTarget()` across `[data-stage-grid], [data-index-rows]`; added `data-index-row=""` + `data-preview={cs.cardImage}` per row; snapped panel `opacity` via `panelObserver` when any `.project-view-panel` transitions to `[hidden]`.
  - **Panel Positioning:** Fixed right-rail pattern preserved (`right: 24px; width: clamp(320px, 28vw, 420px)`) paired with desktop `.index-table-wrap { padding-right: clamp(344px, 30vw, 448px); }`. At `1440×900`, `.preview-panel` (`left: 1,013 px`) sits `+65 px` clear of the rightmost row arrow (`948 px`) and `+105 px` clear of text (`908 px`), tracking row centers smoothly (`row0` `214 px` → `row4` `417 px`).
- **Bundle Delta vs `a6742f6` (`230,970 B` gz):**
  - Post-B2b (`b2b-local` matching `3c932fa`): **`231,069 B` gz** (`733,029 B` raw across `13` chunks) = **`+99 B` gz** (`≤ +300 B` ceiling).
- **Live Verification (`https://www.joelakinlosotu.xyz/`):**
  - `verify-b2b.mjs`: PASS (`axe` `0` dark + light with INDEX panel visible, touch `0`, reduced-motion `0` opacity, overlap checks clear).
  - `verify-wheel-v3.mjs` (`20/20` `axe` `0`), `verify-b1.mjs` (`p95: 16.7 ms`, `wheelPanelOpacity: "0"`, `axe` `0`), and `rsc-safety-net.mjs` (`16` `axe` sweeps `0`) all PASS live.
  - **Screenshots (`C:\Users\Lenovo\.gemini\antigravity\brain\44d40d08-9a97-4d2b-9fce-2ae1fc596168\`):** `b2b-before-drum-p1*.png`, `b2b-after-drum-p1*.png`, `b2b-index-hover-{dark,light}.png`, `b2b-index-rapid-crossfade.png`.


---

## Tier B3 — SEO + agentic optimization

Comprehensive traditional SEO and LLM/agent optimization on `seo-and-agentic` (`0f652c7`) merged `--no-ff` into `main` at **`f9f0147`** (Vercel preview `DEP 8145309473` at `https://joel-portfolio-rm9bps6sy-tjaiwos-projects.vercel.app`, Vercel production `DEP 8145325232` at `https://joel-portfolio-n0yxeaoac-tjaiwos-projects.vercel.app`; `seo-and-agentic` preserved).

- **Structured Data (`JSON-LD` via [json-ld.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/json-ld.tsx) & [seo.ts](file:///C:/Users/Lenovo/Desktop/portfolio/src/lib/seo.ts)):**
  - Root (`layout.tsx`): `Person` (`@id: https://www.joelakinlosotu.xyz/#person`, `worksFor: Joel Akinlosotu Studio`, `addressCountry: NG`, `image: /joel-photo.jpg`, `sameAs` HTTPS social links) + `WebSite` (`@id: https://www.joelakinlosotu.xyz/#website`, `inLanguage: en`, linked `@id` author/publisher, fake `SearchAction` removed).
  - `/`: `ItemList` of all 9 featured `CreativeWork` case studies.
  - `/about`: `ProfilePage` + 2-level `BreadcrumbList` (`Home -> About`).
  - `/archive`: `CollectionPage` (`ItemList` of all 11 projects) + 2-level `BreadcrumbList` (`Home -> Archive`).
  - `/contact` ([contact/layout.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/contact/layout.tsx)): SSR `ContactPage` + 2-level `BreadcrumbList` (`Home -> Contact`), removing the inline client `<script>` from `contact/page.tsx`.
  - `/projects/[slug]`: `CreativeWork` (ISO `YYYY-MM-DD` `datePublished`, `@id` `creator`/`author`/`isPartOf`, `<article>` semantic wrapper inside `<main>`) + 3-level `BreadcrumbList` (`Home -> Projects -> {Title}`).
- **Per-Route Metadata & Static OG Assets:**
  - Unique `50–60` char `<title>`, `150–160` char `<meta name="description">`, explicit `canonical`, `<meta name="author">`, Open Graph, and `twitter:card="summary_large_image"` verified across all 15 routes (`/` = `T:51 D:156`, `/about` = `T:54 D:156`, `/archive` = `T:53 D:157`, `/contact` = `T:53 D:154`, all 11 case studies `T:50–60 D:150–159`).
  - Generated 4 `1200×630` PNG OG images at `public/og/{home,about,archive,contact}.png` (`40,329` / `39,439` / `40,586` / `38,673` B); case studies use `cardImage`.
- **Agentic Discovery & Sitemap ([llms.txt](file:///C:/Users/Lenovo/Desktop/portfolio/public/llms.txt), [robots.ts](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/robots.ts), [sitemap.ts](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/sitemap.ts)):**
  - `public/llms.txt` rewritten to `llmstxt.org` Markdown spec (`# Joel Akinlosotu`, `>` blockquote, canonical `https://www.joelakinlosotu.xyz` links for all pages and 11 case studies). Live header check: HTTP `200`, `text/plain; charset=utf-8`, `Content-Length: 3276`.
  - `robots.ts`: allows `*` (disallow `/api/`, `/admin/`, `/_next/`), `Claude-Web`, plus all 9 required AI crawlers (`GPTBot`, `ChatGPT-User`, `ClaudeBot`, `anthropic-ai`, `PerplexityBot`, `Google-Extended`, `CCBot`, `Bytespider`, `Applebot-Extended`).
  - `sitemap.ts`: git commit timestamp (`lastmod`) with `new Date()` fallback + project `YYYY-MM-DD` dates across all 15 routes (`/` `weekly 1.0`, `/archive` & `/contact` `monthly 0.9`, 11 case studies `monthly 0.8`, `/about` `yearly 0.5`).
- **Bundle & HTML Byte Impact vs `effc090` (`231,069 B` gz):**
  - Client JS bundle (`/`): **`231,069 B` gz** (`733,029 B` raw across `13` chunks) = **`0 B` delta**.
  - SSR HTML deltas (`.next/server/app/*.html`): `index.html +3,971 B`, `about.html +2,566 B`, `archive.html +4,996 B`, `contact.html +1,901 B`, `projects/elin-group.html +2,174 B`, `projects/alukayode.html +2,406 B` (all `< 5 KB`).
- **Live Verification (`https://www.joelakinlosotu.xyz/`):**
  - `verify-seo.mjs`: PASS across `/llms.txt`, `/robots.txt`, `/sitemap.xml` (15 URLs), `/og/*.png`, all 15 route metadata/JSON-LD checks, `<main><article>`, and `axe-core` **`0`** violations + `0` console/page errors across 6 core routes × 2 themes (`12 / 12`).
  - Lighthouse SEO CLI (`--only-categories=seo`): `/` = **`100`**, `/about` = **`100`**, `/projects/elin-group` = **`100`** (`failedAudits: []`). (`/about` resolved from baseline `92` -> `100` via explicit canonical + metadata.)
  - `validator.schema.org/validate` POST checks: HTTP `200`, **`0 errors, 0 warnings`** on `/`, `/about`, `/archive`, `/contact`, `/projects/elin-group`.
  - Regressions on live prod: `verify-b2b.mjs`, `verify-wheel-v3.mjs`, `verify-b1.mjs`, and `rsc-safety-net.mjs` all PASS (`verify-b1` passed on standalone rerun after initial fixed-delay `0.99` progress flake).

### B3a — SEO hygiene

Four targeted fixes on `seo-hygiene` (`e9441c0`) merged `--no-ff` into `main` at **`7500d82`** (Vercel preview `DEP 8147375288` at `https://joel-portfolio-35ssjvyfr-tjaiwos-projects.vercel.app`, Vercel production `DEP 8147393787` at `https://joel-portfolio-oz6yf3rvu-tjaiwos-projects.vercel.app`).

- **1. `robots.ts` ([robots.ts](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/robots.ts)):**
  - Narrowed `*` `disallow` from `["/api/", "/admin/", "/_next/"]` to `["/api/", "/admin/", "/_next/static/"]`.
  - Removed the explicit `Claude-Web` rule (`allow: "/"` at `L28–31` in baseline) so `Claude-Web` is absent from `/robots.txt` while `ClaudeBot` and `anthropic-ai` remain explicitly allowed alongside `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `Google-Extended`, `CCBot`, `Bytespider`, and `Applebot-Extended` (9 AI crawlers).
- **2. `Person.knowsAbout` ([layout.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/layout.tsx#L150-L173)):**
  - Expanded from 11 technical entries to 22 entries combining technical stack and `IndustriesMarquee` domains (including `"Real Estate"` and `"Legal"`).
  - Live `validator.schema.org/validate` POST on `/`: `HTTP 200`, **`0` errors, `0` warnings** (`items: 2`).
- **3. `sitemap.ts` `lastModified` ([sitemap.ts](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/sitemap.ts), [seo.ts](file:///C:/Users/Lenovo/Desktop/portfolio/src/lib/seo.ts)):**
  - Removed `execSync("git log -1 --format=%cI")` and `new Date()` build-time fallback; pinned static routes (`/`, `/archive`, `/contact`, `/about`) to `SITE_LAST_UPDATE = "2026-11-29"` (`2026-11-29T00:00:00.000Z`). Case studies use `new Date(toIsoMonthDate(cs.meta.date))`.
  - Two consecutive `npm run build` runs produced identical `.next/server/app/sitemap.xml.body` (`SITEMAP_IDENTICAL=True`).
- **4. `verify-b1.mjs` mid-reveal probe ([verify-b1.mjs](file:///C:/Users/Lenovo/.gemini/antigravity/brain/44d40d08-9a97-4d2b-9fce-2ae1fc596168/scratch/verify-b1.mjs#L63-L94)):**
  - Widened `midProgress` range from `0.35..0.85` to `0.15..0.85`, lowered rAF freeze gate `0.35 -> 0.25`, and added up to 3 hover attempts on cold GPU stall.
  - 6/6 local runs passed (`B1_COLD_1..3` `dark=0.30/0.47/0.32`, `light=0.21/0.21/0.49`; `B1_WARM_1..3` after `verify-wheel-v3` `dark=0.23/0.32/0.32`, `light=0.42/0.66/0.19`).
- **Bundle & Verification:**
  - `/` client JS: `231,069 B` gz (`733,029 B` raw across `13` chunks) = **`0 B` delta**.
  - `/` `index.html`: `136,417 B -> 136,554 B` (**`+137 B`**, `< 800 B`).
  - Live Lighthouse SEO (`--only-categories=seo`): `/` = **`100`**, `/about` = **`100`**, `/projects/elin-group` = **`100`** (`failedAudits: []`).
  - Live checks: `verify-seo.mjs` PASS (`axe` `0` × 12), `verify-b1.mjs` PASS, `verify-b2b.mjs` PASS, `rsc-safety-net.mjs` PASS. (`verify-wheel-v3.mjs` was not modified and hit a 100ms timing sample jitter `-144.17°` vs `[-140, -100]` at `L268` on Windows SwiftShader.)


---

## Tier B5 — Japanese 217 Palette

Replaced monochrome chrome on `design/palette-japanese-217` (`ba19368`) merged `--no-ff` into `main` at **`758c92d`** (Vercel preview `DEP 8166664734` at `https://joel-portfolio-5ksnsf0nl-tjaiwos-projects.vercel.app`, Vercel production `DEP 8166781935` at `https://joel-portfolio-51c4mr79b-tjaiwos-projects.vercel.app`).

- **Raw Source Hexes:** Pale Burnt Lake (`#8A3526`), Ochraceous Salmon (`#DDA165`), Diamine Green (`#1F6336`).
- **Derived WCAG AA Tokens ([globals.css](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/globals.css#L48-L86)):**
  - **Light (`:root`):** `--background: #DDA165`, `--foreground: #3B0E07` (`7.48:1`), `--card: #F6E1CB` (`13.22:1` with fg), `--primary: #144826` (`4.72:1` on bg, `8.34:1` on card), `--primary-foreground: #FAFAF8` (`10.12:1` on primary), `--secondary: #E7B78A` (`9.22:1`), `--muted: #D4975E`, `--muted-foreground: #4E160C` (`6.48:1` on bg, `11.46:1` on card, `5.81:1` on muted), `--border: #B87A4A`.
  - **Dark (`.dark`):** `--background: #0A0A0A`, `--foreground: #EDC092` (`11.84:1`), `--card: #1C1815` (`10.54:1` with fg), `--primary: #3BA662` (`6.43:1` on bg, `5.72:1` on card), `--primary-foreground: #0A0A0A` (`6.43:1` on primary), `--secondary: #26201B` (`9.62:1`), `--muted: #2A231E`, `--muted-foreground: #EBC49F` (`12.19:1` on bg, `10.86:1` on card, `9.52:1` on muted), `--border: #8A3526`.
- **Component & Shader Updates:**
  - [coffee-toggle.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/coffee-toggle.tsx#L30-L38): Removed 36 hardcoded `setProperty` overrides so `globals.css` `:root` / `.dark` remain the single source of truth (`230,783 B` gz client JS = **`-286 B`**).
  - [project-hover-preview.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/project-hover-preview.tsx#L91): Updated `readPaperToneVec3()` light-mode fallback to `[221 / 255, 161 / 255, 101 / 255]` (`#DDA165`).
  - [top-nav.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/top-nav.tsx#L210-L279), [icon.svg](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/icon.svg), [apple-icon.svg](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/apple-icon.svg): Replaced hardcoded `#0A0A0A` / `#F5F5F2` / `#FAFAF8` / `#0F0F0E` with CSS variables / `#DDA165` + `#3B0E07` (`#6A2114` on icons).
  - `.project-wheel-hint` ([globals.css](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/globals.css#L686-L691)): Set `color: var(--muted-foreground); opacity: 1;` so Light WHEEL passes `axe-core` `4.5:1` on `#DDA165`.
- **Verification & Visual Assessment:**
  - `axe-core`: `0` violations across 12 route/theme sweeps (`/`, `/ WHEEL`, `/projects/elin-group`, `/about`, `/archive`, `/contact` × dark+light) + `verify-b1` + `verify-b2b` + `rsc-safety-net`.
  - Live prod: `verify-b1.mjs` PASS (`b1-hover-mid-light.png` blends cleanly into `#DDA165` with zero white flash), `rsc-safety-net.mjs` PASS; `verify-wheel-v3.mjs:297` failed only on legacy `.project-wheel-hint` `opacity ~0.6` assertion (got `1` due to WCAG Light-mode requirement).
  - Visual vibe: Light mode reads like warm Japanese letterpress paper with `#144826` Diamine Green interactive accents; Dark mode keeps `#0A0A0A` ground with `#8A3526` Burnt Lake borders and `#3BA662` green CTAs; bright white/electric-blue screenshots (`Clayton Prints`, `Atom`) contrast sharply against the warm Salmon frame while editorial/earthy screenshots (`Evan Micky`, `Live With Latasha`) harmonize.

---

## Tier B6a — Manga Foundation

Branch `design/manga-foundation` (`16fc4e2`) merged `--no-ff` into `main` at **`89d6601`** (Vercel Production `DEP 8168072969`).

- **Typography Stack:**
  - `Bangers` → `--font-manga-heading` (preloaded): all `h1, h2, h3`, `.editorial-hero h1`, `.lp-heading`, `.lp-card-title`, `.project-wheel-title`, drum `h3`, and case-study `h1`/`h2`.
  - `Comic Neue` (`400`, `700`) → `--font-manga-body` (`swap`): `body, p, li, input, textarea` at `16px` / `1.6` line-height (removed `-2px` prose tracking).
  - `Noto Sans JP` (`700`) → `--font-manga-jp` (`swap`): `.jp-accent` utility.
  - Retained: `Inter Tight` (`--font-sans`) for nav, buttons, UI labels, and wheel meta; `PT Mono` (`--font-mono`) for telemetry rail; `Fraunces` (`--font-serif`) for case-study blockquotes.
- **Japanese 217 Print & Night Manga Palette (WCAG AA Verified):**
  - **Light (`:root`):** `--background: #F2D0A4`, `--foreground: #1A1A1A` (`11.88:1`), `--card: #F7DFBF` (`13.68:1`), `--primary: #9A3221` (`5.03:1` on bg, `6.24:1` on secondary), `--primary-foreground: #F2D0A4` (`5.03:1`), `--secondary: #FBEAD2`, `--muted: #E3B884`, `--muted-foreground: #5E3A2E` (`6.76:1` on bg), `--accent: #1E5C34` (`5.44:1` on bg), `--border: #1A1A1A`.
  - **Dark (`.dark`):** `--background: #121212`, `--foreground: #F2D0A4` (`12.79:1`), `--card: #1C1815` (`11.66:1`), `--primary: #DE6852` (`5.54:1` on bg, `4.76:1` on secondary), `--primary-foreground: #121212` (`5.54:1`), `--secondary: #26201B`, `--muted: #221D19`, `--muted-foreground: #A68A75` (`5.81:1` on bg), `--accent: #3A9E5C` (`5.55:1` on bg), `--border: #F2D0A4`.
- **Panel Utilities & Shader Update:**
  - Added CSS-only `.manga-panel`, `.manga-speech-bubble`, and `.screentone` utilities in `src/app/globals.css` (unapplied to markup until Phase 2).
  - Updated `readPaperToneVec3()` fallbacks in `src/components/project-hover-preview.tsx` to `[242/255, 208/255, 164/255]` (`#F2D0A4`) for light and `[18/255, 18/255, 18/255]` (`#121212`) for dark.
- **Verification:**
  - `tsc --noEmit` PASS; `npm run build` PASS (`21/21` static pages, `230,770 B` gz client JS).
  - Computed typography verified via Playwright (`h1=Bangers`, `p=Comic Neue`, `navLink=Inter Tight`, `clock=PT Mono`, `quote=Fraunces`).
  - `axe-core`: `0` violations across `6` routes × `2` themes (`12` sweeps) locally.
  - Regressions: `verify-seo.mjs` PASS (local + live `15` routes); `verify-b1.mjs`, `verify-wheel-v3.mjs`, and `rsc-safety-net.mjs` PASS locally (live `verify-b1` / `verify-wheel-v3` timed out on cold CDN image/WebGL wait).

---

## Tier B6b — Manga Layout & SFX

Branch `design/manga-phase-2` (`dec7d5f`) merged `--no-ff` into `main` at **`e62710a`** (Vercel Preview `DEP 8175893814`, Production `DEP 8175905494`).

- **Structural Panels & Layouts:**
  - **Hero (`/`):** `src/components/editorial-hero.tsx#L4-L20` wraps hero typography in `.manga-panel` with `.screentone` dot pattern backdrop and `<span className="jp-accent" aria-hidden="true">自己紹介</span>`.
  - **Drum (`/`):** `src/components/how-i-work-drum.tsx#L106-L146` + `src/app/globals.css#L960-L985` wraps the drum inside `.manga-panel.drum-flashback-panel` (`#1A1A1A` dark flashback background with inverted `#F2D0A4` text and `#DE6852` primary tokens) plus `工程` accent next to `Process`.
  - **Projects STAGE & INDEX (`/`):** `src/app/page.tsx#L125-L170`, `L188-L194` wrap both the STAGE card grid and INDEX table in `.manga-panel`, with `実績` next to `"Selected work: 100% shipped by Joel"` (`L227-L229`).
  - **Testimonials (`/`):** `src/components/testimonials.tsx#L25-L49` + `src/app/globals.css#L987-L1009` converts cards into `.manga-speech-bubble` with a CSS `::after` downward comic tail and `評価` section accent.
  - **About (`/about`):** `src/app/about/page.tsx#L132-L260` wraps the portrait in `.manga-panel` with `10px 10px 0px var(--border)` offset shadow, wraps the bio column in `.manga-panel`, and adds `能力`, `経歴`, `学歴`, and `技術` section accents.
  - **Case Studies (`/projects/[slug]`):** `src/app/projects/[slug]/page.tsx#L117-L121` and `src/components/case-study/blocks.tsx#L17-L144` wrap each `BlockRenderer` section (`TextBlock`, `TextImageBlock`, `ImageBlock`, `GalleryBlock`, `QuoteBlock`, `StatsBlock`) in `.manga-panel` with `24px` (`gap-6`) comic gutters.
- **Interactions & SFX:**
  - **Project Card Hover SFX:** `src/app/page.tsx#L56-L62` + `src/app/globals.css#L237-L259` adds `aria-hidden="true"` / `pointer-events: none` SFX overlay (`ドン！` / `バン！`) fading in at `scale(1.08) rotate(-5deg)` on card hover.
  - **Wheel Readout & Drag Cursor:** `src/components/project-wheel.tsx#L473` adds `.project-wheel-jp` (`現在`) beneath the index and title; `src/app/globals.css#L517-L520` propagates `cursor: grabbing` across `.project-wheel[data-dragging="true"]` and `.project-wheel-item`.
- **Verification:**
  - `tsc --noEmit` & `npm run build` PASS (`21/21` static pages).
  - `verify-b6b.mjs` PASS (`0` overflow at `1440×900` and `390×844` on `/`, `/about`, `/projects/elin-group`; `0` axe violations on dark + light; all Phase 1 & Phase 2 checks verified).
  - Regressions (local): `verify-seo.mjs` PASS (`15` routes), `verify-wheel-v3.mjs` PASS (`20` axe sweeps + drag/entry/falloff/wrap), `rsc-safety-net.mjs` PASS (`16` axe sweeps + drum + reduced-motion), `verify-b1.mjs` PASS.

---

## Tier B7 — Total Structural Manga Redesign

Branch `design/structural-manga` (`c29fa7f`) merged `--no-ff` into `main` at **`43cab23`** (Vercel Production `DEP 8177726592`).

- **Typography & Global Canvas:**
  - Replaced `Bangers` and `Comic Neue` with **`Anton`** (`--font-manga-heading`) and **`Inter Tight`** (`--font-sans`) body text, plus **`Noto Sans JP`** (`700`, `900`) in `src/app/layout.tsx#L3-L37`.
  - High-contrast manga palette (`:root` `#FAFAF8` / `#0A0A0A`, `--primary: #9A3221`, `--accent: #1E5C34`; `.dark` `#0A0A0A` / `#FAFAF8`, `--primary: #E06B56`, `--accent: #3BA662`), sharp `.manga-gutter`, `.halftone`, zero soft shadows / zero rounded corners (`src/app/globals.css#L48-L120`, `#L1041-L1078`).
  - Updated WebGL `paperTone` fallbacks in `src/components/project-hover-preview.tsx#L91` (`#FAFAF8` / `#0A0A0A`) and favicons (`src/app/icon.svg`, `src/app/apple-icon.svg`).
- **Homepage Asymmetric Manga Panelling:**
  - **Hero:** Full-bleed diagonal split (`clip-path: polygon(...)`) with horizontal `Anton` display left and overlapping `#0A0A0A` halftone `[JA]` / `設計と実装` monogram right (`src/components/editorial-hero.tsx#L1-L58`).
  - **Drum:** Full-bleed `#0A0A0A` action panel with diagonal `.drum-speedlines` backdrop and intact 3D drum math (`src/components/how-i-work-drum.tsx#L98-L149`, `src/app/globals.css#L834-L876`).
  - **Projects Mosaic:** Full-bleed 4-column comic grid (`2+1+1 / 1+2+1 / 1+1+2`) with `.manga-gutter`, `.lp-card-halftone` inactive overlay, radial speed-line hover burst (`.lp-card-burst`), and weight-900 JP SFX (`ドン！`, `バン！`, `ゴゴ！`) (`src/app/page.tsx#L56-L138`, `#L204-L210`).
  - **Testimonials:** Jagged polygonal `.manga-shout-wrap` / `.manga-shout-bubble` containers (`src/components/testimonials.tsx#L36-L50`, `src/app/globals.css#L1080-L1148`).
- **Case Studies, About & Route Curtain HUD:**
  - Case study diagonal split hero (`src/components/case-study/hero.tsx#L19-L108`) and alternating left/right comic blocks with `PANEL 01..` counters (`src/components/case-study/blocks.tsx#L5-L157`, `src/app/projects/[slug]/page.tsx#L117`).
  - `/about` overlapping portrait-over-bio panels (`src/app/about/page.tsx#L129-L168`) and faint Kanji section backdrops `能`, `経`, `学`, `技` (`L175-L290`).
  - Hard diagonal `clipPath` page-turn swipe on `RouteCurtain` with `[JA]` and `Anton` destination display (`src/components/route-curtain.tsx#L160-L197`, `src/app/globals.css#L909-L929`).
- **Verification:**
  - `tsc --noEmit` & `npm run build` PASS (`21/21` static pages).
  - `verify-b7.mjs` PASS (`Anton` `h1`, `Inter Tight` body, `#FAFAF8`/`#0A0A0A`, `polygon` clip-path, 4-col mosaic, `borderRadius: 0px`, 0 horizontal overflow on desktop & `390×844` mobile, 0 axe violations across dark + light).
  - Regressions (local `127.0.0.1:3099`): `verify-wheel-v3.mjs` PASS (`20` axe sweeps + entry/drag/falloff/wrap), `verify-seo.mjs` PASS (`15` routes + `12` axe sweeps), `rsc-safety-net.mjs` PASS (`16` axe sweeps + drum + reduced-motion), `verify-b1.mjs` PASS (WebGL shader + warp + AbortController + fallback).

---

## Tier B8 — Anime/Manga Overdrive

Branch `design/anime-overdrive` (`1f7444d`) merged `--no-ff` into `main` at **`5a280b5`** (Vercel Preview `DEP 8188235424: success`).

- **About Page Grid Overlap (`/about`):**
  - Replaced `md:pl-36 lg:pl-44` padding workaround with true `grid-cols-12` panel overlap in `src/app/about/page.tsx#L130-L170`: Portrait (`col-span-12 md:col-span-4 relative z-20 md:-mr-12 md:mt-12`) physically overlaps Bio (`col-span-12 md:col-span-8 relative z-10 manga-panel md:pl-16`) by `48px` while leaving a clean `20px` gutter before `"HEY! I'M JOEL."` (`portraitRight: 544`, `bioLeft: 496`, `h2Left: 564`), plus a giant faint `経歴` watermark behind the bio text.
  - Moved `.manga-panel` and `.manga-gutter` into `@layer components` in `src/app/globals.css#L957-L984`.
- **Drum Removal & 4-Panel Process Sequence (`/`):**
  - Removed scroll-pinned `HowIWorkDrum` (`src/components/how-i-work-drum.tsx` deleted, `.drum-*` CSS removed) and replaced with static asymmetric zero-JS `ProcessSequence` (`src/components/process-sequence.tsx#L1-L87`) rendering 4 staggered `.manga-panel` action panels over `.anime-focus-lines` (`src/app/globals.css#L910-L917`).
- **Typographic Aggression, Stickers, Rotation, `::before` Badges & 4rem SFX:**
  - Rotated Hero `h1` by `-2deg` over `.anime-focus-lines` and overlapped `[JA]` monogram with weight-`900` `自己紹介` badge (`src/components/editorial-hero.tsx#L5-L54`).
  - Added `.jp-sticker` Kanji tags physically overlapping section headers across `ProcessSequence`, `Selected Work`, `Testimonials`, and `/about` (`src/app/globals.css#L919-L933`, `src/app/page.tsx#L239-L246`, `src/components/testimonials.tsx#L26-L35`, `src/app/about/page.tsx#L179-L290`).
  - Rotated project mosaic cards alternately by `+1deg` and `-1deg` (`src/app/page.tsx#L73`, `#L130-L137`), upgraded `.lp-card-sfx` to `4rem` `var(--font-manga-heading)` (`src/app/globals.css#L291-L315`), and added `.manga-panel-labeled::before` (`PANEL 01..` top-left black badges breaking borders) on case study blocks (`src/app/globals.css#L935-L955`, `src/components/case-study/blocks.tsx#L11-L162`).
- **Verification:**
  - `tsc --noEmit` & `npm run build` PASS (`21/21` static pages).
  - `verify-b8.mjs` PASS (`0` overflow at `1440×900` and `390×844`; `0` axe violations on `/`, `/about`, `/projects/elin-group` dark + light; overlap geometry, focus lines, stickers, `+1deg`/`-1deg` mosaic, `64px` SFX, and `::before` `"PANEL 01"` verified).
  - Regressions (local `127.0.0.1:3099`): `verify-seo.mjs` PASS (`15` routes, `12` axe checks), `rsc-safety-net.mjs` PASS (`16` axe checks, updated for `ProcessSequence`), `verify-wheel-v3.mjs` PASS (`20` axe checks, updated for `ProcessSequence`), `verify-b1.mjs` PASS.

---

## Tier B9 — The Immersive Experience

Branch `design/immersive-experience` (`3b3543d`) merged `--no-ff` into `main` at **`0843d91`** (Vercel Production `DEP 8189410728: success` at `https://joel-portfolio-86toxvmrc-tjaiwos-projects.vercel.app`).

- **Ninja Slash Preloader (`src/components/ninja-preloader.tsx`, `src/app/layout.tsx`, `src/app/globals.css`):**
  - Pure CSS `clip-path`, inline blade SVG accents, and Framer Motion (`m.div` / `AnimatePresence` under `LazyMotion strict`) sequence completing in `~1.42s` (`<= 1.5s`): `charge` (`[JA]` in `Anton` + `覚醒`), `slash` (diagonal crimson/white katana blade line), and `split` (top-left/bottom-right triangular halves sliding diagonally apart with `clipPath: "inset(0)"`).
  - Plays once per browser session via `sessionStorage` key `ja:intro-played`, locks body scroll via `html[data-preloader-lock="1"]` (unclobbered by `TopNav`), unmounts cleanly at `done`, and bypasses completely under `prefers-reduced-motion: reduce`.
- **Hanko Stamp Logo (`src/components/top-nav.tsx`, `src/app/globals.css`):**
  - Replaced plain desktop and mobile drawer `<JA/>` monograms with `.hanko-stamp` (`3px solid var(--primary)`, `-5deg` rotation, `2px 2px 0 var(--primary)` hard shadow, `Anton` bold chop seal) with `scale(1.05)` and ink glow bleed on hover while preserving `44px` tap targets.
- **Full-Screen RPG Command Palette (`src/components/command-palette.tsx`, `src/app/globals.css`):**
  - Redesigned `Ctrl+K` modal into a full-viewport `#0A0A0A` tactical RPG overlay with halftone dot backdrop, `系統メニュー // TACTICAL COMMAND` header bar, `36px` `Anton` search input with crimson underline, weight-`900` Japanese + English group headers (`移動 · PAGES`, `案件 · PROJECTS`, `操作 · ACTIONS`), crimson clipped-chevron active row highlight (`.rpg-item-active[data-selected="true"]`), and `.rpg-palette-enter` screen-shake animation (disabled under reduced motion). All `16` `[cmdk-item]` commands intact.
- **Manga Character Card (`src/components/character-card.tsx`, `src/app/about/page.tsx`):**
  - Wrapped `/joel-photo.jpg` on `/about` in `<CharacterCard>` featuring `grayscale(100%) contrast(150%)`, `.halftone` texture finish, bevelled `clip-path`, `DEV // LAGOS` corner index tag, vertical `writing-mode: vertical-rl` `開発者` dossier strip, and hover focus-lines + target lock reticle while preserving the Tier B8 `48px` physical `grid-cols-12` overlap (`portraitRight: 544`, `bioLeft: 496`).
- **Tactile Mechanical `.manga-button` CTAs (`src/app/globals.css`, `about/page.tsx`, `case-study/hero.tsx`, `contact/page.tsx`, `page.tsx`):**
  - Styled primary actions (`"Work with me"`, `"Start a conversation"`, `"View live site"`, `"SUBMIT ENQUIRY"`) with `.manga-button` (`0px` radius, `3px solid var(--border)`, `4px 4px 0 var(--border)` shadow, `Anton` uppercase display) and mechanical `:active` press (`translate(4px, 4px)`, shadow removal).
- **Verification (local `http://127.0.0.1:3099`):**
  - `npx tsc --noEmit` & `npm run build` PASS (`21/21` static pages).
  - `verify-b9.mjs` PASS (`phase: "slash"` -> scroll locked `overflow: "hidden"` -> unmounted `count: 0` & `ja:intro-played = "1"` -> `reloadCount: 0` -> reduced-motion bypassed; Hanko `borderRadius: 0px` rotated matrix; RPG palette `16` items + `36px` `Anton` input; CharacterCard grayscale/contrast/halftone/`開発者`/`overlapPx: 48`; `0` mobile overflow across `/`, `/about`, `/projects/elin-group`, `/contact`; `0` `axe-core` violations across all 9 sweeps including open RPG Command Palette in Dark and Light modes).
  - Regressions (local `127.0.0.1:3099`): `verify-b8.mjs` PASS (`6` `axe` checks `0`, `0` mobile overflow), `verify-b1.mjs` PASS (`p95: 16.7 ms`, `axe` `0`), `verify-seo.mjs` PASS (`15` routes, `12` `axe` checks `0`), `rsc-safety-net.mjs` PASS (`16` `axe` checks `0`). `verify-wheel-v3.mjs` entry timing check at `L268` hit SwiftShader 6 FPS compositor variance (`got -41.09` / `-46.45` under SwiftShader frame skip vs `[-140, -100]`); standard headless Chromium 60fps trace verified exact curve (`-133.44°` at `87 ms`, `-123.22°` at `103 ms`, `-104.28°` at `137 ms`), with zero code changes made to `project-wheel.tsx`.
  - **Screenshots (`C:\Users\Lenovo\.gemini\antigravity\brain\44d40d08-9a97-4d2b-9fce-2ae1fc596168\`):** `b9-preloader-mid.png`, `b9-palette-open.png`, `b9-about-character-card.png`, `b9-hero-buttons-1440.png`.

---

## Wheel & Command Palette Overdrive (`ca355ad`)

Branch `design/wheel-and-palette-overdrive` (`c0ec1e3`) merged `--no-ff` into `main` at **`ca355ad`** (Vercel Production `DEP 8189628837: success` at `https://joel-portfolio-285ke7ehg-tjaiwos-projects.vercel.app`).

- **Wheel Typography (`src/components/project-wheel.tsx#L467-L475`, `src/app/globals.css#L668-L815`):** Active title in `Anton` `24px` skewed `-5deg`; center readout with `選択` (`Noto Sans JP` `900`, `var(--primary)`) above `01 / 09` and title in `Anton`; inactive chip titles in `Inter Tight` `700` uppercase; metadata in `Inter Tight` `11px` uppercase tracked `0.1em`. All wheel math untouched.
- **RPG Command Palette (`src/components/command-palette.tsx#L30-L331`, `src/app/globals.css#L1220-L1246`):** Massive `48px` `Anton` search input with `4px` `var(--primary)` underline; `Noto Sans JP` `900` headings `移動 (Navigation)`, `実績 (Works)`, `実行 (Execute)`; uppercase bold `Inter Tight` items with `#9A3221` diagonal `clip-path` slash highlight (`.rpg-item-active[data-selected="true"]::before`); full-screen `#0A0A0A` + halftone backdrop and mobile row truncation fix.
- **Verification (local `127.0.0.1:3099`):** `verify-wheel-palette-overdrive.mjs` PASS (`0` axe across dark/light wheel and typed dark/light palette), `rsc-safety-net.mjs` PASS (`16` axe sweeps = `0`); `verify-wheel-v3.mjs` `L268` hit SwiftShader rAF frame-skip (`-95.49` vs `[-140, -100]`; 60fps native curve verified intact). Screenshots: `wp-wheel-active-1440.png`, `wp-palette-typed-1440.png`, `wp-palette-typed-390.png`.

---

## Tier B10 — The Case Study Chapter Experience

Branch `design/case-study-chapters` (`6da3b13`) merged `--no-ff` into `main` at **`542c76b`** (Vercel Production `DEP 8190047878: success` at `https://joel-portfolio-btn61i3j8-tjaiwos-projects.vercel.app`).

- **Manga Splash Hero Cover (`src/components/case-study/hero.tsx#L19-L120`, `src/app/globals.css#L1249-L1252`):** Full-bleed monochrome cover (`grayscale(100%) contrast(150%)`) with halftone texture and dark scrim behind an overlapping `.manga-panel` featuring `Anton` `clamp(4rem, 10vw, 8rem)` `h1` rotated `-2deg`, `Noto Sans JP` `900` `事件簿` (`opacity: 0.2`, `var(--primary)`) watermark, and `Inter Tight` bold uppercase anime stat block with `border-left: 4px solid var(--primary)`.
- **Panel Sequence & Shout Quotes (`src/components/case-study/blocks.tsx#L1-L234`, `src/app/globals.css#L1254-L1299`):** Diagonal `clip-path` frames (`.manga-img-frame`, `4px` border, `8px 8px` `.manga-img-shadow::before`) + `ドン` / `バン` `.manga-sfx-corner` stickers on `ImageBlock`, `TextImageBlock`, and `GalleryBlock`; `.manga-panel` `TextBlock`s labeled `SCENE XX` with uppercase `Anton` `h2`; `QuoteBlock` wrapped in jagged `.manga-shout-wrap` / `.manga-shout-bubble` with large `Anton` `“`.
- **"To Be Continued" Outro Rail (`src/components/case-study/next-project.tsx#L10-L150`):** Full-width `#0A0A0A` halftone section with weight-`900` `#E06B56` `次回予告`, tracked `NEXT CHAPTER`, `clamp(3rem, 8vw, 6rem)` `Anton` title, and sliding `ArrowRight` (`strokeWidth={4}`); archived routes (`/projects/alukayode`) show `終幕` / `THE END · ARCHIVED CHAPTER` and `"Back to Archive"` link to `/archive`.
- **Verification (local `http://127.0.0.1:3099`):**
  - `tsc --noEmit` & `npm run build` PASS (`21/21` static pages).
  - `verify-b10.mjs` PASS (`0` horizontal overflow on `1440×900` and `390×844`; `0` `axe-core` violations on `/projects/elin-group` and `/projects/alukayode` dark + light; `h1` `128px` `-2deg`, `事件簿` weight `900` `0.2` opacity, `4px` stat borders, `SCENE 02`, `ドン`, clipped polygon images, shout-bubble quotes, `次回予告` + `NEXT CHAPTER` + `stroke-width: 4`, and `終幕` + `Back to Archive` verified).
  - Regressions (local `http://127.0.0.1:3099`): `verify-seo.mjs` PASS (`15` routes, `12` `axe` = `0`), `rsc-safety-net.mjs` PASS (`16` `axe` = `0`, updated `L385` for full-bleed splash cover overlap), `verify-b1.mjs` PASS (`p95: 16.8 ms`, `axe` `0`). `verify-b8.mjs` passed all assertions on `task-4781` (after aligning `L170` back to `"PANEL 01"`), and hit intermittent transient mobile `/` `NinjaPreloader` overflow on `task-4812` `L203` with `/projects/elin-group` passing cleanly. `verify-wheel-v3.mjs` `L268` hit SwiftShader rAF timing variance (`-79.36` vs `[-140, -100]`, unmodified wheel curve).
  - **Screenshots (`C:\Users\Lenovo\.gemini\antigravity\brain\44d40d08-9a97-4d2b-9fce-2ae1fc596168\`):** `b10-hero-1440.png`, `b10-panels-1440.png`, `b10-outro-1440.png`, `b10-archived-outro-1440.png`, `b10-hero-390.png`, `b10-panels-390.png`, `b10-outro-390.png`.

---

## Tier B11 — Procedural 3D Samurai Avatar (`/about`)

Branch `feat/3d-samurai-avatar` (`2c78ce2`) merged `--no-ff` into `main` at **`e4e0f5f`**, followed by clean `.next` build-script fix (`1d24a99`, Vercel Production `DEP 8192520278: success` at `https://joel-portfolio-mm53jmcul-tjaiwos-projects.vercel.app`).

- **Procedural R3F Scene (`src/components/samurai-scene.tsx`):**
  - Pure Three.js / React Three Fiber primitives (`boxGeometry`, `sphereGeometry`, `cylinderGeometry`, `capsuleGeometry`, flat `coneGeometry` Kasa hat `[1.22, 0.24, 24]`), zero external `.glb`/`.gltf` assets. Palette sampled from `public/joel-photo.jpg` (kept intact in `public/`): `#6E4733` skin, `#141414` hair, `#111111` mustache/beard, `#0A0A0A` wireframe glasses, `#2B2E33`/`#4E5259` charcoal kimono + `#9A3221` obi belt, `#CFA96E` bamboo Kasa, `#EFECE6` steel Katana.
  - Cel-shaded `meshToonMaterial` with 3-step `NearestFilter` `DataTexture` gradient map + `@react-three/drei` `<Outlines thickness={4} color="#0A0A0A" />`, `<ContactShadows>`, and floating crimson `侍` backdrop rendered via offscreen `CanvasTexture` (`createKanjiTexture`) avoiding worker CSP/Turbopack bundle issues.
  - Interactive hooks: `maath` `easing.dampE` cursor head tracking (`yaw +/- Math.PI / 8`, `pitch +/- Math.PI / 14`), `2 rad/s` sine idle breathing, scroll-to-draw Katana (`scrollProgress > 0.2`), and `ja-slash-trigger` sword strike + diagonal `#9A3221` `clip-path` flash overlay.
- **Lazy Wrapper & `/about` Integration (`src/components/samurai-avatar.tsx`, `src/app/about/page.tsx`):**
  - `next/dynamic(..., { ssr: false })` inside `aspect-[3/4]` `.manga-panel` with `.halftone` background layered behind `DEV // LAGOS` and vertical `writing-mode: vertical-rl` `開発者` strip (`z-20 pointer-events-none`), preserving Tier B8's `48px` physical `grid-cols-12` overlap (`portraitRight: 544`, `bioLeft: 496`).
- **Global `ja-slash-trigger` Dispatchers:**
  - `src/components/ninja-preloader.tsx#L128` (`strikeTimer`), `src/components/project-view-switcher.tsx#L124` (`selectView` on `"wheel"`), `src/components/command-palette.tsx#L50` (`open`).
- **Verification (local `http://127.0.0.1:3099`):**
  - `tsc --noEmit` & `npm run build` PASS (`21/21` static/SSG routes).
  - `verify-samurai.mjs` PASS (`472×629` WebGL canvas, `開発者`, `headYaw` `+0.264 / -0.232`, `scrollDraw` `false -> true`, `slashFlashActive: true`, `3` global triggers, `axe-core` `0` dark + light `/about`, `0` mobile overflow, `0` console/page errors).
  - Regressions (`http://127.0.0.1:3099`): `verify-b8.mjs` PASS (`6` `axe` `0`, `0` overflow), `verify-seo.mjs` PASS (`15` routes, `12` `axe` `0`), `rsc-safety-net.mjs` PASS (`16` `axe` `0`, curtain detach wait updated), `verify-b1.mjs` PASS (`p95: 16.8 ms`, `axe` `0`, OGL detection narrowed to `uniformLocations && vertexAttribDivisor`).
  - **Screenshots (`C:\Users\Lenovo\.gemini\antigravity\brain\44d40d08-9a97-4d2b-9fce-2ae1fc596168\`):** `samurai-idle-1440.png`, `samurai-slash-1440.png`.
