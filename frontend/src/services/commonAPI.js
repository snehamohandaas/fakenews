/**
 * Thin fetch wrapper shared by every API call.
 *
 * Always resolves — never throws — so callers branch on `ok` rather than
 * wrapping each call in try/catch. Network failures and timeouts surface as
 * `ok: false` with a human-readable `error`.
 */

import { REQUEST_TIMEOUT_MS } from '../constants';

const JSON_CONTENT_TYPE = 'application/json';

/**
 * @typedef {object} ApiResponse
 * @property {boolean} ok      Whether the request produced a 2xx response.
 * @property {number}  status  HTTP status, or 0 if the request never completed.
 * @property {unknown} data    Parsed response body, or null.
 * @property {string|null} error Human-readable failure reason, or null.
 */

/**
 * Perform an HTTP request.
 *
 * @param {string} method HTTP verb.
 * @param {string} url Absolute request URL.
 * @param {unknown} [body] Request payload; JSON-encoded unless it is FormData.
 * @param {Record<string,string>} [headers] Extra request headers.
 * @returns {Promise<ApiResponse>}
 */
export default async function commonAPI(method, url, body, headers) {
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const config = {
    method,
    headers: headers ?? (isFormData ? {} : { 'Content-Type': JSON_CONTENT_TYPE }),
  };

  if (body !== undefined && body !== null) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  // AbortController stops a hung request from leaving the UI spinning forever.
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  config.signal = controller.signal;

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => null);

    return {
      ok: response.ok,
      status: response.status,
      data,
      error: response.ok ? null : extractErrorMessage(data, response.status),
    };
  } catch (error) {
    const timedOut = error.name === 'AbortError';
    return {
      ok: false,
      status: 0,
      data: null,
      error: timedOut
        ? 'The request timed out. Please try again.'
        : 'Could not reach the server. Check your connection and try again.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Derive a displayable message from an error response body.
 *
 * Handles DRF's two shapes: `{ detail: "..." }` for generic errors and
 * `{ field: ["..."] }` for validation errors.
 *
 * @param {unknown} data Parsed response body.
 * @param {number} status HTTP status code.
 * @returns {string}
 */
function extractErrorMessage(data, status) {
  if (data && typeof data === 'object') {
    if (typeof data.detail === 'string') {
      return data.detail;
    }

    const firstFieldError = Object.values(data).flat().find((value) => typeof value === 'string');
    if (firstFieldError) {
      return firstFieldError;
    }
  }

  return `Request failed with status ${status}.`;
}
