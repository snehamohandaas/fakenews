import { Newspaper, RotateCcw } from 'lucide-react';

import { MAX_NEWS_LENGTH } from '../../constants';

/**
 * Textarea and controls for submitting an article.
 *
 * @param {object} props
 * @param {string} props.text Current article text.
 * @param {(value: string) => void} props.onTextChange Update the article text.
 * @param {() => void} props.onSubmit Send the article for scoring.
 * @param {() => void} props.onReset Clear the input and any result.
 * @param {boolean} props.isLoading Whether a request is in flight.
 * @param {boolean} props.canSubmit Whether submission is currently allowed.
 */
export default function NewsInputPanel({
  text,
  onTextChange,
  onSubmit,
  onReset,
  isLoading,
  canSubmit,
}) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-lg flex flex-col items-center h-full">
      <label htmlFor="news-input" className="sr-only">
        News article text
      </label>
      <textarea
        id="news-input"
        className="w-full border-2 rounded-md resize-none p-3 h-28 md:h-40 mb-1 focus:ring-2 focus:ring-blue-600 outline-none text-gray-700 custom-scrollbar"
        placeholder="Enter your news here ...."
        value={text}
        maxLength={MAX_NEWS_LENGTH}
        onChange={(event) => onTextChange(event.target.value)}
      />

      <div className="w-full text-right text-xs text-gray-400 mb-2">
        {text.length.toLocaleString()} / {MAX_NEWS_LENGTH.toLocaleString()}
      </div>

      <div className="flex flex-row justify-end gap-4 w-full mt-auto">
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-1.5 bg-gray-200 text-gray-700 rounded-md font-medium hover:bg-gray-300 transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 rounded-md font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Newspaper className="w-5 h-5" />
          {isLoading ? 'Checking..' : 'Check News'}
        </button>
      </div>
    </div>
  );
}
