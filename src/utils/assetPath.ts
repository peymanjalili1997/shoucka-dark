/**
 * Normalizes root-relative local asset paths ("/src/assets/..." or "/assets/...")
 * into directory-relative paths ("src/assets/..." or "assets/...") so static deployments
 * under a GitHub Pages repository subpath (e.g. https://user.github.io/repo/) resolve cleanly.
 */
export function resolveAssetPath(url: string): string {
  if (!url) return '';
  if (url.startsWith('/src/assets/') || url.startsWith('/assets/')) {
    return url.slice(1);
  }
  return url;
}
