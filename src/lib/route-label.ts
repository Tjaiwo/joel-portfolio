const STATIC_LABELS: Record<string, string> = {
  "/": "HOME",
  "/about": "ABOUT",
  "/archive": "ARCHIVE",
  "/contact": "CONTACT",
};

export function normalizeRoutePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export function resolveRouteTitle(
  pathname: string,
  projectTitles: Record<string, string>
): string {
  const cleanPath = normalizeRoutePath(pathname);
  if (STATIC_LABELS[cleanPath]) return STATIC_LABELS[cleanPath];

  if (cleanPath.startsWith("/projects/")) {
    const slug = cleanPath.slice("/projects/".length).split("/")[0] ?? "";
    const matched = projectTitles[slug];
    if (matched) return matched.toUpperCase();
  }

  const fallback = cleanPath.replace(/^\/+/, "").replace(/-/g, " ").trim();
  return fallback ? fallback.toUpperCase() : "HOME";
}
