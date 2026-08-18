import AnalysisResult from '../components/detector/AnalysisResult';
import NewsInputPanel from '../components/detector/NewsInputPanel';
import SampleNewsSection from '../components/detector/SampleNewsSection';
import Footer from '../components/layout/Footer';
import useNewsPrediction from '../hooks/useNewsPrediction';

/** Landing page: article input, its analysis, and the sample picker. */
export default function Home() {
  const { text, setText, result, isLoading, canSubmit, submit, reset } = useNewsPrediction();

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col">
      <main className="flex-grow">
        <header className="text-center py-5 px-5 md:px-0">
          <h1 className="text-gray-800 font-bold text-3xl md:text-4xl">
            Uncover the Truth, Instantly
          </h1>
          <p className="text-gray-500 text-sm md:text-md">
            Enter a news article and check its credibility with our fake news detector AI
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6 items-start mx-8 md:mx-20">
          <NewsInputPanel
            text={text}
            onTextChange={setText}
            onSubmit={submit}
            onReset={reset}
            isLoading={isLoading}
            canSubmit={canSubmit}
          />
          <AnalysisResult result={result} />
        </div>

        <SampleNewsSection onSelect={setText} />
      </main>

      <Footer />
    </div>
  );
}
