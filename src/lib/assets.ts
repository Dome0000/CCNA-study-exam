/**
 * Resolves a static asset path safely against Vite's `BASE_URL` so assets work
 * both at root (`/`) and on GitHub Pages subpaths (e.g. `/CCNA-study-exam/`).
 *
 * Never hardcode `/images/...` in JSX or data files; always call `assetUrl('images/...')`.
 */
export function assetUrl(
  relativePath: string,
  baseUrl: string = import.meta.env.BASE_URL,
): string {
  const rawBase = baseUrl || '/';
  const normalizedBase = `${rawBase.replace(/\/+$/, '')}/`;
  const cleanRelative = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanRelative}`;
}
