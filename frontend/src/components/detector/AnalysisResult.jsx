import { FAKE_THRESHOLD } from '../../constants';
import ProbabilityGauge from './ProbabilityGauge';

/** Explains how the score should be read; shown in both result states. */
function ThresholdNote() {
  return (
    <div className="text-center mt-auto">
      <p className="text-gray-500 leading-relaxed max-w-2xl mx-auto">
        * If the news probability is above {FAKE_THRESHOLD}%, it can be considered as fake news
      </p>
    </div>
  );
}

/**
 * Result panel: a gauge once a score arrives, a placeholder before then.
 *
 * @param {object} props
 * @param {{ fake_probability: number } | null} props.result Latest score, if any.
 */
export default function AnalysisResult({ result }) {
  const hasResult = Boolean(result) && Number.isFinite(Number(result.fake_probability));

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 h-full flex flex-col">
      {hasResult ? (
        <>
          <h2 className="text-gray-800 font-semibold text-3xl text-center mb-4">
            Analysis Results
          </h2>
          <div className="flex justify-center flex-grow items-center">
            <ProbabilityGauge probability={result.fake_probability} />
          </div>
        </>
      ) : (
        <p className="text-gray-500 text-center mt-5 md:text-lg md:mt-20">
          Analysis Result will show here..!
        </p>
      )}

      <ThresholdNote />
    </div>
  );
}
