"""URL routes exposed by the fake-news app, mounted under ``/fakenews/``."""

from django.urls import path

from . import views

app_name = "appFakeNews"

urlpatterns = [
    path("submit_form/", views.submit_form, name="submit_form"),
    path("predict_news/", views.predict_news, name="predict_news"),
]
