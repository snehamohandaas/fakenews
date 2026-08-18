import { FAKE_THRESHOLD, VERDICT } from '../../constants';

const RADIUS = 50;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Circular gauge showing a fake-probability score and its verdict.
 *
 * @param {object} props
 * @param {number} props.probability Score from 0 to 100.
 */
export default function ProbabilityGauge({ probability }) {
  const score = Number(probability) || 0;
  const clamped = Math.min(Math.max(score, 0), 100);
  const isFake = score > FAKE_THRESHOLD;

  const toneClass = isFake ? 'text-red-600' : 'text-green-600';
  const strokeColour = isFake ? '#dc2626' : '#16a34a';

  // Fraction of the ring to paint, expressed as a dash/gap pair.
  const dashLength = (clamped / 100) * CIRCUMFERENCE;

  return (
    <div
      className="relative w-32 h-32"
      role="img"
      aria-label={`${clamped}% probability of being fake — ${isFake ? VERDICT.FAKE : VERDICT.LEGIT}`}
    >
      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          stroke={strokeColour}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${dashLength} ${CIRCUMFERENCE}`}
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className={`text-4xl font-bold mb-2 flex items-end ${toneClass}`}>
          {clamped}
          <span className="text-2xl">%</span>
        </div>
        <div className={`text-xl font-semibold ${toneClass}`}>
          {isFake ? VERDICT.FAKE : VERDICT.LEGIT}
        </div>
      </div>
    </div>
  );
}
