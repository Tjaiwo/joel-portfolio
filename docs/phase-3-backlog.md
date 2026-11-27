# Phase 3 Backlog

Recorded at Phase 2 close-out (`feat/telemetry-rail-cmdk` @ `4e13140`). Write-only backlog ordered by engineering priority.

---

## 1. Server Components Conversion (Primary Phase 3 Item)
- **Target routes:** `/` ([src/app/page.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/page.tsx#L1)), `/about` ([src/app/about/page.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/app/about/page.tsx#L1)), `/projects/[slug]` ([src/components/case-study/hero.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/case-study/hero.tsx#L1)).
- **Scope:** Move static and above-the-fold page trees to React Server Components; isolate only below-the-fold `ProjectCard` motion reveals (`src/app/page.tsx:26`), `EXPERIENCE` row reveals (`src/app/about/page.tsx:7`, `L150`), and interactive controls as lightweight Client islands.
- **Measured Evidence Driving This Work:** On `4e13140` preview mobile Lighthouse runs, `"use client"` route hydration (`86d10f68de2d4a8f.js`) consumes `913–1,245 ms` main-thread CPU on `/`, `/about`, and `/projects/elin-group`, pushing `obsFCP` to `1,562–3,783 ms` and creating pre-FCP `lcp-breakdown-insight` `elementRenderDelay` of `342–3,120 ms`.
- **Expected Impact:** Reduce `/` mobile `TBT` toward `~800 ms`, cut `obsLCP` toward `~800–1,200 ms`, and establish healthy margin under Gate G-LCP-3 (`LCP ≤ 2,500 ms`).
- **Acceptance Criteria:**
  - Add Playwright coverage for every reveal primitive (`ProjectCard` below-fold reveal, `EXPERIENCE` rows, hero parity) **before** conversion.
  - All Phase 1–2 motion, `prefers-reduced-motion: reduce`, landmark (`headers: 1, mains: 1, h1s: 1`), and `axe-core` (`0` violations across dark & light) gates continue to pass.

## 2. Mobile TBT Reduction (`1,558 ms` Median / `2,056 ms` Peak)
- **Measured Evidence:** Preview `/` mobile Lighthouse TBT runs on `4e13140` recorded **`1,026 ms` / `2,056 ms` / `1,558 ms`** (median `1,558 ms`, with `home-2` exceeding the `2,000 ms` threshold).
- **Driver:** Directly tied to Priority #1 (`86d10f68de2d4a8f.js` scripting `793–1,105 ms` + `styleLayout` `916–1,240 ms` on initial `/` hydration).

## 3. Real `public/cv.pdf` + `Download CV` Palette Action
- **Target:** Create `public/cv.pdf` and restore a `Download CV` command item inside the `Actions` group in [src/components/command-palette.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/command-palette.tsx#L191) pointing to the real static PDF asset (the placeholder stub was removed in `e8b7eb0`).

## 4. `/archive` Decision & 9-vs-11 Project Curation
- **Target:** Decide whether to curate `/` to **9** flagship works (symmetric `3×3` desktop grid) while routing the remaining **2** case studies to a new `/archive` page, or keep all **11** on `/` and align any editorial copy referencing `"Eleven"`.

## 5. `AVAILABLE FOR Q1` Availability Copy Constant
- **Target:** [src/components/top-nav.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/top-nav.tsx#L96-L118) (`AVAILABLE FOR Q1` and screen-reader `Available for Q1`).
- **Scope:** Confirm Q1 availability copy or update it, and extract the hardcoded string (both mobile `aria-label`/`sr-only` at `L96`/`L101` and desktop badge at `L118`) into a single shared constant.

## 6. `THEME_CHANGE_EVENT` Assumption Comment
- **Target:** [src/components/coffee-toggle.tsx](file:///C:/Users/Lenovo/Desktop/portfolio/src/components/coffee-toggle.tsx#L6) (`L6`, `L26-L27`, `L77`).
- **Scope:** Add a concise one-line comment explaining that custom `THEME_CHANGE_EVENT` syncing assumes `CoffeeToggle` is always mounted via `TopNav`.
