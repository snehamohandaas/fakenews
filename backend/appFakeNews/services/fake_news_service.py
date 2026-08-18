"""
Fake-news classification backed by a locally stored Random Forest model.

The model and its TF-IDF vectoriser are pickled scikit-learn objects produced
by the training pipeline (see ``Model/``).  They are loaded once, lazily, on
first use and then reused for the lifetime of the process, because
deserialising them costs on the order of a second.

Security note
-------------
``pickle`` executes arbitrary code during deserialisation.  Only load model
files you produced yourself or otherwise trust.  ``MODEL_DIR`` is
operator-controlled configuration, never user input.
"""

from __future__ import annotations

import logging
import pickle
import threading
from pathlib import Path

from django.conf import settings
from sklearn.pipeline import Pipeline

logger = logging.getLogger(__name__)

# Fallback length, in characters, used when the full article cannot be
# vectorised (usually because it exceeds the vectoriser's expectations).
_TRUNCATION_LENGTH = 1000


class ModelLoadError(RuntimeError):
    """Raised when the model artefacts cannot be read from disk."""


class PredictionError(RuntimeError):
    """Raised when an article cannot be scored."""


class FakeNewsPredictor:
    """Scores news articles for the probability that they are fabricated."""

    def __init__(self, model_dir: Path | None = None, version: str | None = None) -> None:
        self._model_dir = Path(model_dir or settings.MODEL_DIR)
        self._version = version or settings.MODEL_VERSION
        self._pipeline: Pipeline | None = None
        self._lock = threading.Lock()

    @property
    def model_path(self) -> Path:
        """Filesystem location of the pickled classifier."""
        return self._model_dir / f"Model_{self._version}.sav"

    @property
    def vectorizer_path(self) -> Path:
        """Filesystem location of the pickled vectoriser."""
        return self._model_dir / f"RFVectorizer_{self._version}.sav"

    def _build_pipeline(self) -> Pipeline:
        """Deserialise the model artefacts into a scikit-learn pipeline."""
        for path in (self.model_path, self.vectorizer_path):
            if not path.is_file():
                raise ModelLoadError(f"Model artefact not found: {path}")

        try:
            with self.model_path.open("rb") as model_file:
                classifier = pickle.load(model_file)
            with self.vectorizer_path.open("rb") as vectorizer_file:
                vectorizer = pickle.load(vectorizer_file)
        except (OSError, pickle.UnpicklingError, AttributeError, ImportError) as exc:
            # AttributeError/ImportError show up when the installed
            # scikit-learn version differs from the one used for training.
            raise ModelLoadError(
                f"Could not load model artefacts from {self._model_dir}. "
                "Check that scikit-learn and numpy match the pinned versions."
            ) from exc

        logger.info("Loaded fake-news model version %s", self._version)
        return Pipeline(steps=[("RFvectorizer", vectorizer), ("RF", classifier)])

    @property
    def pipeline(self) -> Pipeline:
        """The lazily built, thread-safe, process-wide prediction pipeline."""
        if self._pipeline is None:
            with self._lock:
                if self._pipeline is None:
                    self._pipeline = self._build_pipeline()
        return self._pipeline

    def predict(self, news_text: str) -> float:
        """
        Return the probability, as a percentage, that ``news_text`` is fake.

        Args:
            news_text: The article body to classify.

        Returns:
            A float in the range 0.0-100.0.

        Raises:
            PredictionError: The text could not be scored, even after being
                truncated to a length the vectoriser accepts.
            ModelLoadError: The model artefacts are missing or unreadable.
        """
        if not news_text or not news_text.strip():
            raise PredictionError("Cannot classify empty text.")

        try:
            return self._score(news_text)
        except (ValueError, MemoryError) as exc:
            # Very long or unusual input can overflow the vectoriser; retry
            # with a truncated copy before giving up.
            logger.warning("Full-text prediction failed (%s); retrying truncated.", exc)

        try:
            return self._score(news_text[:_TRUNCATION_LENGTH])
        except (ValueError, MemoryError) as exc:
            raise PredictionError("Unable to classify the supplied text.") from exc

    def _score(self, text: str) -> float:
        """Run the pipeline and return the fake-class probability as a percentage."""
        probabilities = self.pipeline.predict_proba([text])[0]
        return float(probabilities[0] * 100.0)


_predictor: FakeNewsPredictor | None = None
_predictor_lock = threading.Lock()


def get_predictor() -> FakeNewsPredictor:
    """
    Return the shared predictor instance.

    Using an accessor rather than a module-level instance keeps import time
    cheap and lets tests substitute a double.
    """
    global _predictor  # pylint: disable=global-statement
    if _predictor is None:
        with _predictor_lock:
            if _predictor is None:
                _predictor = FakeNewsPredictor()
    return _predictor
