/**
 * Shared constants.
 *
 * Values that appear in more than one component live here so that changing a
 * rule (the fake/legit cut-off, say) touches exactly one line.
 */

/** Scores at or above this percentage are presented as fake. */
export const FAKE_THRESHOLD = 50;

/** Sample articles shown per page in the picker. */
export const SAMPLES_PER_PAGE = 4;

/** Longest article the UI will submit, mirroring the backend's limit. */
export const MAX_NEWS_LENGTH = 20000;

/** Verdict labels rendered alongside a score. */
export const VERDICT = {
  FAKE: 'FAKE',
  LEGIT: 'LEGIT',
};

/** Request timeout, in milliseconds, for API calls. */
export const REQUEST_TIMEOUT_MS = 30000;
