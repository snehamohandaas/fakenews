"""Endpoint tests. The ML model is stubbed so the suite runs without artefacts."""

# Test method names describe the scenario under test; separate docstrings would
# only restate them.
# pylint: disable=missing-function-docstring

from unittest.mock import patch

from django.test import TestCase
from django.urls import reverse
from rest_framework import status

from appFakeNews.models import FakeNewsFormSubmission, UserNewsLog
from appFakeNews.services import ModelLoadError, PredictionError


class PredictNewsViewTests(TestCase):
    """Behaviour of ``POST /fakenews/predict_news/``."""

    def setUp(self) -> None:
        self.url = reverse("appFakeNews:predict_news")

    @patch("appFakeNews.views.get_predictor")
    def test_returns_probability_for_valid_text(self, mock_get_predictor) -> None:
        mock_get_predictor.return_value.predict.return_value = 73.456

        response = self.client.post(self.url, {"text": "Some article body."}, "application/json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json(), {"fake_probability": 73.46})

    @patch("appFakeNews.views.get_predictor")
    def test_logs_prediction_without_storing_identifiers(self, mock_get_predictor) -> None:
        mock_get_predictor.return_value.predict.return_value = 12.0

        self.client.post(self.url, {"text": "Another article."}, "application/json")

        log = UserNewsLog.objects.get()
        self.assertEqual(log.news_text, "Another article.")
        self.assertEqual(log.fake_probability, 12.0)
        # The privacy guarantee: no requester identifier is persisted.
        self.assertFalse(hasattr(log, "ip_address"))

    def test_rejects_blank_text(self) -> None:
        response = self.client.post(self.url, {"text": "   "}, "application/json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_missing_text(self) -> None:
        response = self.client.post(self.url, {}, "application/json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_text_over_the_length_limit(self) -> None:
        with self.settings(MAX_NEWS_TEXT_LENGTH=10):
            response = self.client.post(self.url, {"text": "x" * 50}, "application/json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch("appFakeNews.views.get_predictor")
    def test_returns_503_when_model_is_unavailable(self, mock_get_predictor) -> None:
        mock_get_predictor.return_value.predict.side_effect = ModelLoadError("missing")

        response = self.client.post(self.url, {"text": "Article."}, "application/json")

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertFalse(UserNewsLog.objects.exists())

    @patch("appFakeNews.views.get_predictor")
    def test_returns_422_when_text_cannot_be_scored(self, mock_get_predictor) -> None:
        mock_get_predictor.return_value.predict.side_effect = PredictionError("bad input")

        response = self.client.post(self.url, {"text": "Article."}, "application/json")

        self.assertEqual(response.status_code, status.HTTP_422_UNPROCESSABLE_ENTITY)


class SubmitFormViewTests(TestCase):
    """Behaviour of ``POST /fakenews/submit_form/``."""

    def setUp(self) -> None:
        self.url = reverse("appFakeNews:submit_form")
        self.payload = {
            "first_name": "Ada",
            "last_name": "Lovelace",
            "company": "Analytical Engines",
            "email": "ada@example.com",
            "project": ["Fake News", "Resume Parser"],
            "message": "Interested in the detector.",
            "recaptcha_token": "test-token",
        }

    @patch("appFakeNews.serializers.requests.post")
    def test_creates_submission_when_captcha_passes(self, mock_post) -> None:
        mock_post.return_value.json.return_value = {"success": True}
        mock_post.return_value.raise_for_status.return_value = None

        with self.settings(RECAPTCHA_SECRET_KEY="secret"):
            response = self.client.post(self.url, self.payload, "application/json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        submission = FakeNewsFormSubmission.objects.get()
        self.assertEqual(submission.email, "ada@example.com")
        self.assertEqual(submission.project, "Fake News, Resume Parser")

    @patch("appFakeNews.serializers.requests.post")
    def test_rejects_submission_when_captcha_fails(self, mock_post) -> None:
        mock_post.return_value.json.return_value = {"success": False}
        mock_post.return_value.raise_for_status.return_value = None

        with self.settings(RECAPTCHA_SECRET_KEY="secret"):
            response = self.client.post(self.url, self.payload, "application/json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(FakeNewsFormSubmission.objects.exists())

    def test_rejects_submission_when_captcha_is_not_configured(self) -> None:
        with self.settings(RECAPTCHA_SECRET_KEY=""):
            response = self.client.post(self.url, self.payload, "application/json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(FakeNewsFormSubmission.objects.exists())

    @patch("appFakeNews.serializers.requests.post")
    def test_requires_at_least_one_project(self, mock_post) -> None:
        mock_post.return_value.json.return_value = {"success": True}
        mock_post.return_value.raise_for_status.return_value = None
        payload = {**self.payload, "project": []}

        with self.settings(RECAPTCHA_SECRET_KEY="secret"):
            response = self.client.post(self.url, payload, "application/json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("project", response.json())
