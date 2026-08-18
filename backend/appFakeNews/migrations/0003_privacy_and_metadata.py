"""
Drop the stored requester IP address and tidy model metadata.

The prediction log previously recorded the caller's IP alongside the article
text. That identifier served no product purpose and made the table personal
data, so it is removed here. Existing rows keep their text and score.
"""

from django.db import migrations, models


class Migration(migrations.Migration):
    """Remove UserNewsLog.ip_address and add ordering/indexes."""

    dependencies = [
        ("appFakeNews", "0002_usernewslog"),
    ]

    operations = [
        migrations.RemoveField(
            model_name="usernewslog",
            name="ip_address",
        ),
        migrations.AlterField(
            model_name="fakenewsformsubmission",
            name="submitted_at",
            field=models.DateTimeField(auto_now_add=True),
        ),
        migrations.AlterField(
            model_name="fakenewsformsubmission",
            name="project",
            field=models.TextField(
                help_text="Comma-separated list of products the user selected."
            ),
        ),
        migrations.AlterField(
            model_name="usernewslog",
            name="fake_probability",
            field=models.FloatField(help_text="Probability the article is fake, 0-100."),
        ),
        migrations.AlterModelOptions(
            name="fakenewsformsubmission",
            options={
                "ordering": ["-submitted_at"],
                "verbose_name": "contact form submission",
                "verbose_name_plural": "contact form submissions",
            },
        ),
        migrations.AlterModelOptions(
            name="usernewslog",
            options={
                "ordering": ["-timestamp"],
                "verbose_name": "prediction log",
                "verbose_name_plural": "prediction logs",
            },
        ),
        migrations.AddIndex(
            model_name="fakenewsformsubmission",
            index=models.Index(
                fields=["-submitted_at"], name="appFakeNews_submitt_e76c07_idx"
            ),
        ),
        migrations.AddIndex(
            model_name="usernewslog",
            index=models.Index(fields=["-timestamp"], name="appFakeNews_timesta_5ae895_idx"),
        ),
    ]
