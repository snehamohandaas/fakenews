# Fake News Detector — Backend

Django REST API that scores news articles with a Random Forest classifier and
records "Connect Us" enquiries.

For the full project overview see the [root README](../README.md).

## Requirements

- Python 3.12 (64-bit)
- MySQL 8 (optional — SQLite is the zero-config default)

> The pickled model in `Model/` was trained with **scikit-learn 1.2.2** and
> **numpy 1.26.4**. Those versions are pinned in `requirements.txt` and do not
> build on Python 3.13+, so use 3.12.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # then edit it
python manage.py migrate
python manage.py runserver
```

The API is then on http://localhost:8000, mounted under `/fakenews/`.

With no `DB_*` variables set the app uses SQLite, so no database server is
needed for local work. Set `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`,
`DB_HOST` and `DB_PORT` to use MySQL instead.

## Configuration

Every setting is read from the environment. `.env.example` documents all of
them; the ones you must set before deploying are:

| Variable | Notes |
|---|---|
| `DJANGO_SECRET_KEY` | Required when `DJANGO_DEBUG` is off — the app refuses to start without it. |
| `DJANGO_DEBUG` | `False` in production. |
| `DJANGO_ALLOWED_HOSTS` | Your real hostnames, comma-separated. Never `*`. |
| `CORS_ALLOWED_ORIGINS` | Exact browser origins allowed to call the API. |
| `RECAPTCHA_SECRET_KEY` | Without it the contact form rejects every submission. |

Generate a secret key:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

## Architecture

```
appFakeNews/
├── views.py          Thin HTTP layer: parse, delegate, respond
├── serializers.py    Request validation and response shaping
├── services/         Business logic
│   ├── fake_news_service.py   Lazy model loading and prediction
│   └── csv_export.py          Optional CSV mirror of submissions
├── models.py         Database schema
└── tests/            Test suite
```

Views contain no business logic. The predictor is loaded lazily on first use
and cached for the process lifetime, behind a lock so concurrent first
requests cannot each trigger a load.

## API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/fakenews/predict_news/` | Score an article for fakeness |
| POST | `/fakenews/submit_form/` | Submit a contact enquiry |

### `POST /fakenews/predict_news/`

```jsonc
// Request
{ "text": "The article body to classify." }

// 200 OK
{ "fake_probability": 73.46 }
```

| Status | Meaning |
|---|---|
| `400` | Missing, blank, or over-long text |
| `422` | Text could not be analysed |
| `429` | Rate limit exceeded (`ANON_THROTTLE_RATE`, default 30/min) |
| `503` | Model artefacts unavailable |

### `POST /fakenews/submit_form/`

Requires a valid `recaptcha_token`. Returns `201` on success, `400` on
validation or captcha failure.

## Development

```bash
pip install -r requirements-dev.txt

python -m pylint --rcfile=../.pylintrc appFakeNews fake_news manage.py
python manage.py test
python manage.py makemigrations --check --dry-run
```

The lint score is expected to stay at 10.00/10. Tests stub the model, so they
run without the artefacts in `Model/` being loadable.

## Docker

```bash
docker build -t fakenews-backend .
docker run -p 8000:8000 --env-file .env fakenews-backend
```

The image runs Gunicorn as a non-root user. It is a multi-stage build, so the
compiler toolchain used for `mysqlclient` is not present in the final image.

## Notes

**Privacy.** Prediction requests are logged with the article text and score
only. No IP address or other requester identifier is stored.

**Pickle.** Loading the model deserialises a pickle, which executes arbitrary
code. Only use `.sav` files you trust. `MODEL_DIR` is operator configuration
and is never derived from user input.
