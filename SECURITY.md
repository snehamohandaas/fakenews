# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for a security problem.

Report it privately through
[GitHub's private vulnerability reporting](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)
on this repository, or email the maintainers.

Please include the affected version or commit, reproduction steps, and the
impact you believe it has. We aim to acknowledge reports within a few working
days.

## Scope

In scope: the Django API, the React frontend, the Docker images, and the
default configuration shipped in this repository.

Out of scope: vulnerabilities in third-party dependencies that have no
exploitable path in this application (report those upstream), and findings that
require an already-compromised host.

## Deploying safely

The defaults in this repository are tuned for local development. Before
exposing an instance publicly:

- **Set `DJANGO_SECRET_KEY`** to a freshly generated value. The application
  refuses to start without one when `DJANGO_DEBUG` is off.
- **Keep `DJANGO_DEBUG=False`.** Debug mode leaks settings, stack traces and
  SQL to anyone who triggers an error.
- **Set `DJANGO_ALLOWED_HOSTS`** to your real hostnames. Never `*`.
- **Set `CORS_ALLOWED_ORIGINS`** to the exact origins that need API access.
- **Serve over HTTPS.** With `DJANGO_DEBUG=False` the app enables HSTS, secure
  cookies and an SSL redirect; those protections assume TLS terminates in front
  of it.
- **Set `RECAPTCHA_SECRET_KEY`.** Without it the contact form rejects every
  submission, by design — it fails closed rather than accepting unverified
  input.
- **Review `ANON_THROTTLE_RATE`.** The prediction endpoint is unauthenticated
  and CPU-bound; the default is 30 requests per minute per client.
- **Leave `ENABLE_CSV_EXPORT` off** unless you need it. It writes contact
  details to a plaintext file inside the application directory.

## Model artefacts

The classifier is loaded with `pickle`, which executes arbitrary code during
deserialisation. Only load `.sav` files you produced yourself or obtained from
a trusted source. `MODEL_DIR` is operator configuration and is never derived
from user input.

## Secrets

No credential belongs in this repository. Configuration is read from
environment variables, `.env` files are git-ignored, and `.env.example` files
carry placeholders only. If you believe a secret was committed at any point,
treat it as compromised and rotate it — removing it from the working tree does
not remove it from git history.
