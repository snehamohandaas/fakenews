"""Root URL configuration for the fake_news project."""

from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("fakenews/", include("appFakeNews.urls")),
]
