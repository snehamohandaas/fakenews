# Fake News Detector

A full-stack web application that scores a news article for the probability
that it is fabricated, using a Random Forest classifier over TF-IDF features.

Enter an article — or pick one of the bundled samples — and the app returns a
percentage score with a fake/legit verdict.

## Tech stack

| Layer     | Technology                                     |
|-----------|------------------------------------------------|
| Frontend  | React 19, Vite 7, Tailwind CSS 3               |
| Backend   | Python 3.12, Django 5.2, Django REST Framework |
| Model     | scikit-learn 1.2.2 (Random Forest + TF-IDF)    |
| Database  | MySQL 8 (SQLite by default for local dev)      |
| Packaging | Docker, Docker Compose                         |

## Repository layout

```
fakenews/
├── backend/                    Django REST API
│   ├── appFakeNews/
│   │   ├── migrations/
│   │   ├── services/           Business logic (model loading, CSV export)
│   │   ├── tests/              Test suite
│   │   ├── admin.py
│   │   ├── models.py
│   │   ├── serializers.py      Request/response validation
│   │   ├── urls.py
│   │   └── views.py            Thin HTTP layer
│   ├── fake_news/              Project settings, URLs, WSGI/ASGI
│   ├── CSV/                    Runtime exports (git-ignored)
│   ├── Model/                  Pickled classifier and vectoriser
│   ├── .env.example
│   ├── Dockerfile
│   ├── requirements.txt
│   └── requirements-dev.txt
│
├── frontend/                   React single-page app
│   ├── src/
│   │   ├── components/
│   │   │   ├── contact/        Connect Us modal and its fields
│   │   │   ├── detector/       Input panel, gauge, sample picker
│   │   │   ├── layout/         Header, Footer
│   │   │   └── ui/             Reusable primitives
│   │   ├── constants/          Shared values (thresholds, page sizes)
│   │   ├── data/               Demo articles, product list
│   │   ├── hooks/              Stateful logic, separated from markup
│   │   ├── pages/
│   │   └── services/           API client
│   ├── .env.example
│   ├── Dockerfile
│   └── nginx.conf
│
├── dataset/                    Paired fake/legit reference articles
├── docker-compose.yml
├── .pylintrc
└── LICENSE
```

## Getting started

### Prerequisites

- Python 3.12 (64-bit)
- Node.js 22+
- Docker and Docker Compose (optional, for the containerised stack)

> **Python version matters.** The pickled model was trained with
> scikit-learn 1.2.2 and numpy 1.26.4. Loading it under materially different
> versions raises an error, and those versions do not build on Python 3.13+.

### Option A — Docker Compose

```bash
git clone <your-repository-url>
cd fakenews

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit both files: set DJANGO_SECRET_KEY, DB_PASSWORD, and the reCAPTCHA keys.

docker compose up --build
```

This starts MySQL on 3306, the API on 8000, and the frontend on 5173.

### Option B — Run locally

**Backend**

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # then edit it
python manage.py migrate
python manage.py runserver
```

With no `DB_*` variables set, the backend uses SQLite, so it runs without a
database server.

**Frontend**

```bash
cd frontend
npm install
cp .env.example .env             # then edit it
npm run dev
```

Open http://localhost:5173.

## Configuration

No credential is committed to this repository. Every deployment value is read
from the environment; see `backend/.env.example` and `frontend/.env.example`
for the full annotated list.

### Backend (`backend/.env`)

| Variable | Purpose | Default |
|---|---|---|
| `DJANGO_SECRET_KEY` | Django signing key. **Required** unless `DJANGO_DEBUG` is on. | — |
| `DJANGO_DEBUG` | Enable debug mode. Must be off in production. | `False` |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated hostnames. | `localhost,127.0.0.1` in debug |
| `DB_ENGINE` … `DB_PORT` | Database connection. Omit entirely for SQLite. | SQLite |
| `CORS_ALLOWED_ORIGINS` | Comma-separated browser origins allowed to call the API. | localhost in debug |
| `RECAPTCHA_SECRET_KEY` | Server-side reCAPTCHA v2 secret. | — |
| `ANON_THROTTLE_RATE` | Rate limit for the public prediction endpoint. | `30/minute` |
| `MAX_NEWS_TEXT_LENGTH` | Longest accepted article, in characters. | `20000` |
| `ENABLE_CSV_EXPORT` | Mirror contact submissions to a CSV file. | `False` |

Generate a secret key with:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

### Frontend (`frontend/.env`)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL, including the `/fakenews` mount point. |
| `VITE_RECAPTCHA_SITE_KEY` | Public reCAPTCHA v2 site key. |

> Vite inlines every `VITE_`-prefixed variable into the browser bundle. Only
> publishable values belong there — never a server-side secret.

## API

Base path: `/fakenews/`

### `POST /fakenews/predict_news/`

```json
{ "text": "The article body to classify." }
```

```json
{ "fake_probability": 73.46 }
```

A score above 50 is presented as fake. Responses: `400` invalid input,
`422` text could not be analysed, `429` rate limited, `503` model unavailable.

### `POST /fakenews/submit_form/`

```json
{
  "first_name": "Ada",
  "last_name": "Lovelace",
  "company": "Analytical Engines",
  "email": "ada@example.com",
  "project": ["Fake News"],
  "message": "Interested in the detector.",
  "recaptcha_token": "<token from the reCAPTCHA widget>"
}
```

Returns `201` on success, `400` if validation or captcha verification fails.

## Development

```bash
# Backend: lint and test
cd backend
pip install -r requirements-dev.txt
python -m pylint --rcfile=../.pylintrc appFakeNews fake_news manage.py
python manage.py test

# Frontend: lint and build
cd frontend
npm run lint
npm run build
```

Both linters are clean and the backend suite passes; CI enforces this on every
push (`.github/workflows/ci.yml`).

## Privacy

The prediction endpoint stores the submitted article text and its score for
model-quality analysis. It records **no** requester identifiers — no IP
address, no session, no headers.

The contact form stores the details a user voluntarily submits. The optional
CSV mirror (`ENABLE_CSV_EXPORT`) writes those details to a plaintext file and
is off by default; if you turn it on, that file is personal data and is
git-ignored for good reason.

## Model

`backend/Model/` holds two pickled scikit-learn artefacts: the Random Forest
classifier and its TF-IDF vectoriser. They are loaded once, lazily, on the
first prediction request.

> **Note on `pickle`.** Deserialising a pickle executes arbitrary code. Only
> load model files you produced or otherwise trust. `MODEL_DIR` is operator
> configuration and is never influenced by user input.

## Limitations

The classifier is a bag-of-words Random Forest trained on a fixed English news
corpus in 2023. It has no knowledge of events after that date, does not verify
claims against sources, and is sensitive to writing style as much as to
truthfulness. **Treat its output as a weak signal, not a verdict** — it is a
demonstration of a text-classification pipeline, not a fact-checking service.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security issues: [SECURITY.md](SECURITY.md).

## License

Licensed under the GNU General Public License v3.0 — see [LICENSE](LICENSE).

The contents of [`dataset/`](dataset/README.md) are third-party news excerpts
and are **not** covered by that licence; see the directory's README.
