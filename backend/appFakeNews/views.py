"""
HTTP endpoints for the fake-news detection app.

Two public, unauthenticated POST endpoints are exposed:

``submit_form/``
    Accepts a "Connect Us" enquiry, verifies its reCAPTCHA token, persists it,
    and optionally mirrors it to a CSV file.

``predict_news/``
    Scores an article for the probability that it is fabricated and records an
    anonymous log entry for model-quality analysis.

Views stay thin: validation lives in the serializers and behaviour lives in
:mod:`appFakeNews.services`.
"""

import logging

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.request import Request
from rest_framework.response import Response

from .models import UserNewsLog
from .serializers import (
    FakeNewsPredictionSerializer,
    FakeNewsResultSerializer,
    FormSubmissionSerializer,
)
from .services import (
    ModelLoadError,
    PredictionError,
    export_contact_submission,
    get_predictor,
)

logger = logging.getLogger(__name__)


@api_view(["POST"])
def submit_form(request: Request) -> Response:
    """Record a "Connect Us" contact-form submission."""
    serializer = FormSubmissionSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    submission = serializer.save()
    export_contact_submission(submission)

    return Response(
        {"message": "Form submitted successfully"},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
def predict_news(request: Request) -> Response:
    """Return the probability that the supplied article is fake."""
    serializer = FakeNewsPredictionSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    text = serializer.validated_data["text"]

    try:
        fake_probability = round(get_predictor().predict(text), 2)
    except ModelLoadError:
        logger.exception("Prediction model is unavailable.")
        return Response(
            {"detail": "The prediction model is unavailable. Please try again later."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    except PredictionError:
        logger.exception("Could not classify the submitted text.")
        return Response(
            {"detail": "The supplied text could not be analysed."},
            status=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )

    # Anonymous record kept for model-quality analysis. No requester
    # identifiers (IP address, headers, session) are stored.
    UserNewsLog.objects.create(news_text=text, fake_probability=fake_probability)

    result = FakeNewsResultSerializer({"fake_probability": fake_probability})
    return Response(result.data, status=status.HTTP_200_OK)
