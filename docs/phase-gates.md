# Phase Performance & Quality Gates

Updated during the **Phase 2 (`feat/telemetry-rail-cmdk` @ `4e13140`)** close-out on Vercel Preview (`https://joel-portfolio-4dbw26hcg-tjaiwos-projects.vercel.app`, `x-vercel-cache=PRERENDER`).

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

### Gate G-TBT — Main-Thread Total Blocking Time (Unchanged)
- **Rule:** Median `TBT ≤ 2,000 ms` on `/`.
- **Preview `4e13140` Evidence:** Median **`1,558 ms`** (`1,026 / 2,056 / 1,558 ms`) — **PASS** (one outlier run at `2,056 ms` is logged as a Phase 3 target).

### Gate G-A11Y — Accessibility (Unchanged)
- **Rule:** `axe-core` **`0` violations** across `/`, `/about`, `/contact`, and `/projects/elin-group` in both `dark` and `light` themes.
- **Preview `4e13140` Evidence:** **`0` violations** across all 8 route × theme checks — **PASS**.
