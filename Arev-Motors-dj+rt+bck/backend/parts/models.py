from django.db import models

from vehicles.models import VehicleModel


class Supplier(models.Model):
    name = models.CharField(max_length=150, unique=True)
    contact_phone = models.CharField(max_length=30, blank=True)
    contact_email = models.EmailField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Part(models.Model):
    part_number = models.CharField(max_length=60, unique=True)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    supplier = models.ForeignKey(
        Supplier,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="parts",
    )
    compatible_models = models.ManyToManyField(
        VehicleModel,
        related_name="compatible_parts",
        blank=True,
        help_text="Which vehicle models this part fits — used to filter the catalog to a customer's specific vehicle.",
    )

    cost_price = models.DecimalField(max_digits=10, decimal_places=2, help_text="What Arev Motors pays.")
    sale_price = models.DecimalField(max_digits=10, decimal_places=2, help_text="What the customer pays.")
    quantity_in_stock = models.PositiveIntegerField(default=0)

    has_warranty = models.BooleanField(default=False)
    warranty_period_months = models.PositiveIntegerField(null=True, blank=True)
    is_reclaimable = models.BooleanField(
        default=False,
        help_text="Whether this part can be recovered/reclaimed when replaced (e.g. sent back to a supplier for credit).",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.part_number} — {self.name}"

