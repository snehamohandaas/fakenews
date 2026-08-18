"""Database models for the fake-news detection app."""

from django.db import models


class FakeNewsFormSubmission(models.Model):
    """A "Connect Us" contact-form submission."""

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    company = models.CharField(max_length=100)
    email = models.EmailField()
    project = models.TextField(help_text="Comma-separated list of products the user selected.")
    message = models.TextField()
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-submitted_at"]
        verbose_name = "contact form submission"
        verbose_name_plural = "contact form submissions"
        indexes = [models.Index(fields=["-submitted_at"])]

    def __str__(self) -> str:
        return f"{self.first_name} {self.last_name} - {self.company}"


class UserNewsLog(models.Model):
    """
    An anonymous record of one prediction request.

    Deliberately stores no identifying information about the requester: the
    article text and the resulting score are kept for model-quality analysis
    only.
    """

    timestamp = models.DateTimeField(auto_now_add=True)
    news_text = models.TextField()
    fake_probability = models.FloatField(help_text="Probability the article is fake, 0-100.")

    class Meta:
        ordering = ["-timestamp"]
        verbose_name = "prediction log"
        verbose_name_plural = "prediction logs"
        indexes = [models.Index(fields=["-timestamp"])]

    def __str__(self) -> str:
        return f"{self.timestamp} | {self.fake_probability:.2f}%"
