"""App configuration for the fake-news detection app."""

from django.apps import AppConfig


class AppfakenewsConfig(AppConfig):
    """Default configuration for the ``appFakeNews`` application."""

    default_auto_field = "django.db.models.BigAutoField"
    name = "appFakeNews"
    verbose_name = "Fake News Detection"
