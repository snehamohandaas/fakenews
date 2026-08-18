/** State and side effects for the article-scoring panel. */

import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';

import { MAX_NEWS_LENGTH } from '../constants';
import { checkNewsAPI } from '../services/allAPI';

/**
 * Manage the article text, its score, and the request lifecycle.
 *
 * @returns {{
 *   text: string,
 *   setText: (value: string) => void,
 *   result: { fake_probability: number } | null,
 *   isLoading: boolean,
 *   canSubmit: boolean,
 *   submit: () => Promise<void>,
 *   reset: () => void,
 * }}
 */
export default function useNewsPrediction() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const canSubmit = text.trim().length > 0 && !isLoading;

  const reset = useCallback(() => {
    setText('');
    setResult(null);
  }, []);

  const submit = useCallback(async () => {
    const article = text.trim();

    if (!article) {
      toast.warning('Enter some news text first.');
      return;
    }

    if (article.length > MAX_NEWS_LENGTH) {
      toast.warning(`Please keep the article under ${MAX_NEWS_LENGTH.toLocaleString()} characters.`);
      return;
    }

    setIsLoading(true);
    try {
      const response = await checkNewsAPI({ text: article });

      if (response.ok) {
        setResult(response.data);
      } else {
        // Previously a non-200 left the panel silently unchanged.
        setResult(null);
        toast.error(response.error ?? 'Could not analyse that article.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [text]);

  return { text, setText, result, isLoading, canSubmit, submit, reset };
}
