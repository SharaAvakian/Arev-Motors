from django.conf import settings
from django.db import models

from parts.models import Part
from vehicles.models import Vehicle


class Service(models.Model):
    """Catalog entry — a kind of service Arev Motors offers."""

    class Kind(models.TextChoices):
        FREE = "free", "Free"
        PAID = "paid", "Paid"
        WARRANTY = "warranty", "Warranty"

    name = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.PAID)
    base_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return self.name


class WorkOrder(models.Model):
    """One actual service visit for a specific vehicle."""

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"

    vehicle = models.ForeignKey(Vehicle, on_delete=models.PROTECT, related_name="work_orders")
    service = models.ForeignKey(Service, on_delete=models.PROTECT, related_name="work_orders")
    handled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="work_orders_handled",
        limit_choices_to={"is_employee": True},
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    notes = models.TextField(blank=True)
    customer_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"WO#{self.pk} — {self.vehicle.vin} — {self.service.name}"


class PartUsed(models.Model):
    """A part consumed or replaced as part of a work order."""

    work_order = models.ForeignKey(WorkOrder, on_delete=models.CASCADE, related_name="parts_used")
    part = models.ForeignKey(Part, on_delete=models.PROTECT, related_name="usages")
    quantity = models.PositiveIntegerField(default=1)
    was_free = models.BooleanField(default=False)
    was_warranty = models.BooleanField(default=False)
    customer_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return f"{self.quantity} × {self.part.part_number} on WO#{self.work_order_id}"
