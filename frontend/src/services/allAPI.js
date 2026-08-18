/** Typed wrappers around the backend's endpoints. */

import { buildUrl } from './apiConfig';
import commonAPI from './commonAPI';

/**
 * Submit a "Connect Us" enquiry.
 *
 * @param {object} payload Contact form fields plus a `recaptcha_token`.
 * @returns {Promise<import('./commonAPI').ApiResponse>}
 */
export const connectUsAPI = (payload) => commonAPI('POST', buildUrl('submit_form/'), payload);

/**
 * Score an article for the probability that it is fake.
 *
 * @param {{ text: string }} payload The article body to classify.
 * @returns {Promise<import('./commonAPI').ApiResponse>}
 */
export const checkNewsAPI = (payload) => commonAPI('POST', buildUrl('predict_news/'), payload);
