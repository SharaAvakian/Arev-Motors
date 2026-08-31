from django.db import models

from vehicles.models import Vehicle


class Device(models.Model):
    """A connected device installed in a customer's vehicle. Hardware and
    protocol aren't chosen yet — this only tracks facts that don't depend
    on which hardware ends up being used."""

    identifier = models.CharField(max_length=100, unique=True, help_text="Device serial number / hardware ID.")
    manufacturer = models.CharField(max_length=100, blank=True)
    model_name = models.CharField(max_length=100, blank=True)

    vehicle = models.ForeignKey(
        Vehicle,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="devices",
    )
    is_active = models.BooleanField(default=True)
    installed_at = models.DateTimeField(null=True, blank=True)

    subscription_starts_at = models.DateField(null=True, blank=True)
    subscription_expires_at = models.DateField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.identifier


class TelemetryReading(models.Model):
    """One data point received from a device. `data` holds whatever the
    hardware actually sends — deliberately unconstrained until a real
    hardware/protocol decision exists. `kind` is just enough structure to
    filter by (e.g. 'diagnostic', 'location', 'status')."""

    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name="readings")
    kind = models.CharField(max_length=50, blank=True)
    data = models.JSONField(default=dict, blank=True)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-recorded_at"]

    def __str__(self):
        return f"{self.device.identifier} — {self.kind or 'reading'}"
