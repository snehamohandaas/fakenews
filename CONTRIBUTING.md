# Contributing

Thanks for your interest in improving the Fake News Detector.

## Getting set up

Follow the "Run locally" instructions in the [README](README.md#option-b--run-locally).
For backend work you also want the development tools:

```bash
cd backend
pip install -r requirements-dev.txt
```

## Before opening a pull request

Both checks below run in CI, so it saves a round trip to run them locally.

```bash
# Backend
cd backend
python -m pylint --rcfile=../.pylintrc appFakeNews fake_news manage.py   # must stay at 10.00/10
python manage.py test                                                    # must pass

# Frontend
cd frontend
npm run lint                                                             # must be clean
npm run build                                                            # must succeed
```

## Code standards

**Python**

- Line length 100, enforced by `.pylintrc`.
- Public modules, classes and functions carry docstrings.
- Type hints on function signatures where they add clarity.
- Catch specific exceptions. A bare `except Exception` that swallows an error
  and returns a plausible-looking default hides real failures — the prediction
  service previously returned `0.0` (rendered as "LEGIT") on any error.
- Business logic belongs in `appFakeNews/services/`; views stay thin and
  validation stays in serializers.

**JavaScript / React**

- Function components with hooks. One component per file.
- Stateful logic goes in `src/hooks/`; components stay presentational where
  practical.
- Strict equality (`===`) is enforced by ESLint.
- No `console.log` in committed code; `console.warn` and `console.error` are
  allowed for genuine diagnostics.
- Values shared by more than one component belong in `src/constants/`.

## Commits and pull requests

Write commit messages in the imperative mood ("Add rate limiting to the
prediction endpoint"), explaining why the change is needed where that is not
obvious.

In the pull request, describe what changed and how you verified it. Include
tests for behaviour changes.

## Never commit

- `.env` files or any real credential, key or token.
- Contents of `backend/CSV/` — these are runtime exports containing personal
  data.
- `node_modules/`, `dist/`, virtual environments, or `db.sqlite3`.

If a secret is committed by accident, rotate it. Removing it from the working
tree does not remove it from git history.

## Reporting bugs

Open an issue with reproduction steps, what you expected, and what happened.
For security problems, follow [SECURITY.md](SECURITY.md) instead — do not open
a public issue.

## License

Contributions are accepted under the GNU General Public License v3.0, the
licence covering this project.
