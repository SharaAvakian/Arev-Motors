from django.db import models


class TimestampedModel(models.Model):
    """Abstract base — inherit from this on new models instead of
    redeclaring created_at/updated_at every time."""

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
