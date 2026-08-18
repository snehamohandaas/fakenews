"""
Optional CSV mirror of contact-form submissions.

Disabled unless ``ENABLE_CSV_EXPORT`` is set, because the file contains
personal data.  Failures here are logged and swallowed: a full disk must never
turn a successful submission into an HTTP 500.
"""

from __future__ import annotations

import csv
import logging
import threading
from pathlib import Path

from django.conf import settings

logger = logging.getLogger(__name__)

CONTACT_CSV_FILENAME = "ConnectUsLog.csv"
CONTACT_CSV_HEADER = (
    "first_name",
    "last_name",
    "company",
    "email",
    "project",
    "message",
    "submitted_at",
)

# csv.writer is not safe against concurrent appends from multiple threads.
_write_lock = threading.Lock()


def _ensure_header(path: Path) -> None:
    """Write the column header if the file is new or empty."""
    if path.exists() and path.stat().st_size > 0:
        return
    with path.open("w", encoding="utf-8", newline="") as handle:
        csv.writer(handle).writerow(CONTACT_CSV_HEADER)


def export_contact_submission(submission) -> None:
    """
    Append one :class:`~appFakeNews.models.FakeNewsFormSubmission` to the CSV log.

    Does nothing unless ``settings.ENABLE_CSV_EXPORT`` is true.
    """
    if not settings.ENABLE_CSV_EXPORT:
        return

    csv_dir = Path(settings.CSV_DIR)
    path = csv_dir / CONTACT_CSV_FILENAME

    try:
        csv_dir.mkdir(parents=True, exist_ok=True)
        with _write_lock:
            _ensure_header(path)
            with path.open("a", encoding="utf-8", newline="") as handle:
                csv.writer(handle).writerow(
                    [
                        submission.first_name,
                        submission.last_name,
                        submission.company,
                        submission.email,
                        submission.project,
                        submission.message,
                        submission.submitted_at.isoformat(),
                    ]
                )
    except OSError:
        logger.exception("Could not append submission %s to %s", submission.pk, path)
