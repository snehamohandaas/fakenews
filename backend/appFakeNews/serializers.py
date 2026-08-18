"""DRF serializers for the contact form and the prediction endpoint."""

import logging

import requests
from django.conf import settings
from rest_framework import serializers

from .models import FakeNewsFormSubmission

logger = logging.getLogger(__name__)

RECAPTCHA_TIMEOUT_SECONDS = 10


class FormSubmissionSerializer(serializers.ModelSerializer):
    """Validates a "Connect Us" submission, including its reCAPTCHA token."""

    project = serializers.ListField(
        child=serializers.CharField(max_length=100),
        min_length=1,
        write_only=True,
        error_messages={"min_length": "At least one project must be selected."},
    )
    recaptcha_token = serializers.CharField(write_only=True)

    class Meta:
        model = FakeNewsFormSubmission
        fields = [
            "first_name",
            "last_name",
            "company",
            "email",
            "project",
            "message",
            "recaptcha_token",
        ]

    def validate_recaptcha_token(self, value: str) -> str:
        """Verify the token with Google's siteverify API."""
        if not settings.RECAPTCHA_SECRET_KEY:
            logger.error("RECAPTCHA_SECRET_KEY is not configured; rejecting submission.")
            raise serializers.ValidationError("reCAPTCHA is not configured on the server.")

        try:
            response = requests.post(
                settings.RECAPTCHA_VERIFY_URL,
                data={"secret": settings.RECAPTCHA_SECRET_KEY, "response": value},
                timeout=RECAPTCHA_TIMEOUT_SECONDS,
            )
            response.raise_for_status()
            result = response.json()
        except (requests.RequestException, ValueError) as exc:
            logger.warning("reCAPTCHA verification could not be completed: %s", exc)
            raise serializers.ValidationError(
                "Could not reach the reCAPTCHA service. Please try again."
            ) from exc

        if not result.get("success", False):
            raise serializers.ValidationError("reCAPTCHA verification failed.")
        return value

    def create(self, validated_data: dict) -> FakeNewsFormSubmission:
        """Flatten the project list into the model's text column."""
        validated_data.pop("recaptcha_token", None)
        validated_data["project"] = ", ".join(validated_data.pop("project", []))
        return super().create(validated_data)


class ReadOnlySerializer(serializers.Serializer):
    """
    A serializer used only for validation or output shaping.

    DRF's ``Serializer`` leaves ``create``/``update`` abstract. They are
    implemented once here so the concrete classes below stay declarative;
    subclasses carry an ``abstract-method`` disable because pylint treats any
    ``NotImplementedError`` body as still-abstract.
    """

    def create(self, validated_data):
        raise NotImplementedError("This serializer does not persist data.")

    def update(self, instance, validated_data):
        raise NotImplementedError("This serializer does not persist data.")


class FakeNewsPredictionSerializer(ReadOnlySerializer):  # pylint: disable=abstract-method
    """Validates the article text submitted to the prediction endpoint."""

    text = serializers.CharField(trim_whitespace=True, allow_blank=False)

    def validate_text(self, value: str) -> str:
        """
        Enforce the configured maximum article length.

        The limit is read here rather than passed as ``max_length`` on the
        field, so that ``MAX_NEWS_TEXT_LENGTH`` stays configurable at runtime
        instead of being frozen when this module is first imported.
        """
        max_length = settings.MAX_NEWS_TEXT_LENGTH
        if len(value) > max_length:
            raise serializers.ValidationError(
                f"Article text may not exceed {max_length} characters."
            )
        return value


class FakeNewsResultSerializer(ReadOnlySerializer):  # pylint: disable=abstract-method
    """Shapes the prediction response body."""

    fake_probability = serializers.FloatField()
