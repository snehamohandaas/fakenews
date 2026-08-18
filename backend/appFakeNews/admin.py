"""Django admin registrations for the fake-news app."""

from django.contrib import admin

from .models import FakeNewsFormSubmission, UserNewsLog


@admin.register(FakeNewsFormSubmission)
class FakeNewsFormSubmissionAdmin(admin.ModelAdmin):
    """Read-oriented admin for contact-form submissions."""

    list_display = ("first_name", "last_name", "company", "email", "submitted_at")
    list_filter = ("submitted_at",)
    search_fields = ("first_name", "last_name", "company", "email", "message")
    date_hierarchy = "submitted_at"
    readonly_fields = ("submitted_at",)


@admin.register(UserNewsLog)
class UserNewsLogAdmin(admin.ModelAdmin):
    """Read-only admin for anonymous prediction logs."""

    list_display = ("timestamp", "fake_probability", "text_preview")
    list_filter = ("timestamp",)
    search_fields = ("news_text",)
    date_hierarchy = "timestamp"
    readonly_fields = ("timestamp", "news_text", "fake_probability")

    @admin.display(description="Article preview")
    def text_preview(self, obj: UserNewsLog) -> str:
        """First 80 characters of the submitted article."""
        return f"{obj.news_text[:80]}..." if len(obj.news_text) > 80 else obj.news_text

    def has_add_permission(self, request) -> bool:
        return False

    def has_change_permission(self, request, obj=None) -> bool:
        return False
