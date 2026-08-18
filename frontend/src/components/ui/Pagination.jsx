import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Numbered pager with previous/next controls.
 *
 * @param {object} props
 * @param {number} props.page Current 1-based page.
 * @param {number} props.totalPages Total number of pages.
 * @param {boolean} props.isFirstPage Whether the first page is shown.
 * @param {boolean} props.isLastPage Whether the last page is shown.
 * @param {(page: number) => void} props.onGoToPage Jump to a specific page.
 * @param {() => void} props.onPrevious Step back one page.
 * @param {() => void} props.onNext Step forward one page.
 */
export default function Pagination({
  page,
  totalPages,
  isFirstPage,
  isLastPage,
  onGoToPage,
  onPrevious,
  onNext,
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="flex justify-center md:justify-end items-center gap-1" aria-label="Pagination">
      <button
        type="button"
        onClick={onPrevious}
        disabled={isFirstPage}
        aria-label="Previous page"
        className={`font-semibold p-1 rounded ${
          isFirstPage ? 'text-gray-400 cursor-not-allowed' : 'text-gray-900 hover:bg-gray-200'
        }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-2">
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => {
          const isCurrent = pageNumber === page;

          return (
            <button
              key={pageNumber}
              type="button"
              onClick={() => onGoToPage(pageNumber)}
              aria-label={`Go to page ${pageNumber}`}
              aria-current={isCurrent ? 'page' : undefined}
              className={`w-7 h-7 rounded-lg font-medium transition-colors ${
                isCurrent ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-300'
              }`}
            >
              {pageNumber}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={isLastPage}
        aria-label="Next page"
        className={`font-semibold p-1 rounded ${
          isLastPage ? 'text-gray-400 cursor-not-allowed' : 'text-gray-900 hover:bg-gray-200'
        }`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </nav>
  );
}
