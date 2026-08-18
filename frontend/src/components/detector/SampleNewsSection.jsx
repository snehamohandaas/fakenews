import { SAMPLES_PER_PAGE, VERDICT } from '../../constants';
import sampleNews from '../../data/samplenews';
import usePagination from '../../hooks/usePagination';
import Pagination from '../ui/Pagination';

/**
 * One selectable sample article.
 *
 * @param {object} props
 * @param {{ id: number, category: string, title: string, description: string }} props.article
 * @param {(description: string) => void} props.onSelect Load the article into the input.
 */
function SampleNewsCard({ article, onSelect }) {
  const isFake = article.category === VERDICT.FAKE;

  return (
    <button
      type="button"
      onClick={() => onSelect(article.description)}
      className="bg-white px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer text-left w-full"
    >
      <span
        className={`inline-block text-xs px-3 py-1 font-medium rounded-full mb-1 ${
          isFake ? 'text-red-600 bg-red-100' : 'text-green-600 bg-green-100'
        }`}
      >
        {article.category}
      </span>
      <h3 className="text-gray-800 font-semibold text-lg mb-1">{article.title}</h3>
      <p className="text-gray-500 text-sm h-20 overflow-y-auto custom-scrollbar">
        {article.description}
      </p>
    </button>
  );
}

/**
 * Paginated gallery of demo articles the visitor can load into the input.
 *
 * @param {object} props
 * @param {(description: string) => void} props.onSelect Load an article's text.
 */
export default function SampleNewsSection({ onSelect }) {
  const { page, totalPages, pageItems, goToPage, next, previous, isFirstPage, isLastPage } =
    usePagination(sampleNews, SAMPLES_PER_PAGE);

  return (
    <section className="mt-8 px-8 mb-6">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-5">
          <h2 className="text-gray-800 font-semibold text-3xl">Sample News</h2>
          <p className="text-gray-500">You can choose any of the news below.</p>
        </header>

        <div className="grid md:grid-cols-2 gap-4 mb-5">
          {pageItems.map((article) => (
            <SampleNewsCard key={article.id} article={article} onSelect={onSelect} />
          ))}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          isFirstPage={isFirstPage}
          isLastPage={isLastPage}
          onGoToPage={goToPage}
          onPrevious={previous}
          onNext={next}
        />
      </div>
    </section>
  );
}
