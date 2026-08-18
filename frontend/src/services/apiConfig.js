/**
 * API base-URL resolution.
 *
 * `VITE_API_URL` is read once at module load. Trailing slashes are normalised
 * here so that callers can join paths without worrying about whether the
 * configured value ended in one — previously `http://host:8000` +
 * `submit_form/` silently produced `http://host:8000submit_form/`.
 */

const RAW_BASE_URL = import.meta.env.VITE_API_URL ?? '';

if (!RAW_BASE_URL && import.meta.env.DEV) {
  // Surfaced only in development; a missing base URL in a production build is
  // a deployment error that should be caught before shipping.
  console.warn(
    '[config] VITE_API_URL is not set. Copy .env.example to .env and set it, ' +
      'e.g. VITE_API_URL=http://localhost:8000/fakenews',
  );
}

/** The API root, guaranteed to have no trailing slash. */
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

/**
 * Join the configured base URL with an endpoint path.
 *
 * @param {string} path Endpoint path, with or without a leading slash.
 * @returns {string} An absolute URL.
 */
export function buildUrl(path) {
  return `${API_BASE_URL}/${String(path).replace(/^\/+/, '')}`;
}
