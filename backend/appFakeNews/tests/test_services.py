"""Unit tests for the service layer."""

# Test method names describe the scenario under test; separate docstrings would
# only restate them.
# pylint: disable=missing-function-docstring

import shutil
import tempfile
from pathlib import Path
from unittest.mock import MagicMock, patch

from django.test import TestCase, override_settings

from appFakeNews.models import FakeNewsFormSubmission
from appFakeNews.services import export_contact_submission
from appFakeNews.services.csv_export import CONTACT_CSV_FILENAME
from appFakeNews.services.fake_news_service import (
    FakeNewsPredictor,
    ModelLoadError,
    PredictionError,
)

MISSING_DIR = Path("/nonexistent-model-dir")


class TempDirMixin:
    """Provides a temporary directory that is removed after each test."""

    def make_temp_dir(self) -> Path:
        """Return a fresh temporary directory registered for cleanup."""
        directory = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, directory, True)
        return directory


class FakeNewsPredictorTests(TempDirMixin, TestCase):
    """Prediction behaviour, with the scikit-learn pipeline stubbed out."""

    @staticmethod
    def _predictor_with_pipeline(pipeline) -> FakeNewsPredictor:
        """Build a predictor whose pipeline is already resolved to ``pipeline``."""
        predictor = FakeNewsPredictor(model_dir=MISSING_DIR, version="test")
        predictor._pipeline = pipeline  # pylint: disable=protected-access
        return predictor

    def test_converts_probability_to_percentage(self) -> None:
        pipeline = MagicMock()
        pipeline.predict_proba.return_value = [[0.8, 0.2]]

        result = self._predictor_with_pipeline(pipeline).predict("An article.")

        self.assertAlmostEqual(result, 80.0)

    def test_retries_with_truncated_text_when_full_text_fails(self) -> None:
        pipeline = MagicMock()
        pipeline.predict_proba.side_effect = [ValueError("too long"), [[0.3, 0.7]]]

        result = self._predictor_with_pipeline(pipeline).predict("x" * 5000)

        self.assertAlmostEqual(result, 30.0)
        self.assertEqual(pipeline.predict_proba.call_count, 2)
        # The retry must use a shortened copy of the input.
        self.assertEqual(len(pipeline.predict_proba.call_args[0][0][0]), 1000)

    def test_raises_prediction_error_when_both_attempts_fail(self) -> None:
        pipeline = MagicMock()
        pipeline.predict_proba.side_effect = ValueError("nope")

        with self.assertRaises(PredictionError):
            self._predictor_with_pipeline(pipeline).predict("An article.")

    def test_rejects_empty_text(self) -> None:
        with self.assertRaises(PredictionError):
            self._predictor_with_pipeline(MagicMock()).predict("   ")

    def test_raises_model_load_error_when_artefacts_are_missing(self) -> None:
        predictor = FakeNewsPredictor(model_dir=MISSING_DIR, version="test")

        with self.assertRaises(ModelLoadError):
            _ = predictor.pipeline

    def test_raises_model_load_error_on_corrupt_artefacts(self) -> None:
        model_dir = self.make_temp_dir()
        (model_dir / "Model_test.sav").write_bytes(b"not a pickle")
        (model_dir / "RFVectorizer_test.sav").write_bytes(b"not a pickle")
        predictor = FakeNewsPredictor(model_dir=model_dir, version="test")

        with self.assertRaises(ModelLoadError):
            _ = predictor.pipeline

    def test_loads_pipeline_only_once(self) -> None:
        predictor = FakeNewsPredictor(model_dir=MISSING_DIR, version="test")
        sentinel = MagicMock()

        with patch.object(predictor, "_build_pipeline", return_value=sentinel) as build:
            self.assertIs(predictor.pipeline, sentinel)
            self.assertIs(predictor.pipeline, sentinel)

        build.assert_called_once()


class CsvExportTests(TempDirMixin, TestCase):
    """The optional CSV mirror of contact submissions."""

    def setUp(self) -> None:
        self.csv_dir = self.make_temp_dir()
        self.submission = FakeNewsFormSubmission.objects.create(
            first_name="Ada",
            last_name="Lovelace",
            company="Analytical Engines",
            email="ada@example.com",
            project="Fake News",
            message="Hello",
        )

    def _csv_lines(self) -> list[str]:
        """Return the exported CSV as a list of lines."""
        return (self.csv_dir / CONTACT_CSV_FILENAME).read_text(encoding="utf-8").splitlines()

    def test_writes_nothing_when_export_is_disabled(self) -> None:
        with override_settings(ENABLE_CSV_EXPORT=False, CSV_DIR=self.csv_dir):
            export_contact_submission(self.submission)

        self.assertFalse((self.csv_dir / CONTACT_CSV_FILENAME).exists())

    def test_writes_header_and_row_when_enabled(self) -> None:
        with override_settings(ENABLE_CSV_EXPORT=True, CSV_DIR=self.csv_dir):
            export_contact_submission(self.submission)

        lines = self._csv_lines()
        self.assertEqual(len(lines), 2)
        self.assertTrue(lines[0].startswith("first_name,"))
        self.assertIn("ada@example.com", lines[1])

    def test_appends_without_repeating_the_header(self) -> None:
        with override_settings(ENABLE_CSV_EXPORT=True, CSV_DIR=self.csv_dir):
            export_contact_submission(self.submission)
            export_contact_submission(self.submission)

        self.assertEqual(len(self._csv_lines()), 3)

    def test_disk_errors_do_not_propagate(self) -> None:
        with override_settings(ENABLE_CSV_EXPORT=True, CSV_DIR=self.csv_dir):
            with patch("pathlib.Path.open", side_effect=OSError("disk full")):
                export_contact_submission(self.submission)  # must not raise
