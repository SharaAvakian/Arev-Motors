from django.core.validators import RegexValidator
from django.db import models

from customers.models import Customer


class Brand(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class VehicleModel(models.Model):
    brand = models.ForeignKey(Brand, on_delete=models.CASCADE, related_name="models")
    name = models.CharField(max_length=100)

    class Meta:
        unique_together = ("brand", "name")

    def __str__(self):
        return f"{self.brand.name} {self.name}"


vin_validator = RegexValidator(
    regex=r"^[A-HJ-NPR-Z0-9]{17}$",
    message="VIN must be exactly 17 characters (letters and digits, excluding I, O, Q).",
)


class Vehicle(models.Model):
    class Status(models.TextChoices):
        IN_STOCK = "in_stock", "In Stock"
        SOLD = "sold", "Sold"
        RESERVED = "reserved", "Reserved"

    vin = models.CharField(
        max_length=17,
        unique=True,
        validators=[vin_validator],
        help_text="17-character Vehicle Identification Number.",
    )
    model = models.ForeignKey(VehicleModel, on_delete=models.PROTECT, related_name="vehicles")
    year = models.PositiveIntegerField()
    color = models.CharField(max_length=50, blank=True)
    owner = models.ForeignKey(
        Customer,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="vehicles",
        help_text="Empty for vehicles still in Arev Motors' own inventory, not yet sold.",
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.IN_STOCK)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.vin} ({self.model})"
    
    
    
    
    
    
    
    #this is where the images related to the cars is lacoted 
class VehicleImage(models.Model):
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="vehicles/")
    caption = models.CharField(max_length=150, blank=True)
    is_primary = models.BooleanField(default=False, help_text="Shown first in the gallery / used as the catalog thumbnail.")

    class Meta:
        ordering = ["-is_primary", "id"]

    def __str__(self):
        return f"Image for {self.vehicle.vin}"
