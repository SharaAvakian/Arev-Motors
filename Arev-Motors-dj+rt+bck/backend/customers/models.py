from django.conf import settings
from django.db import models


class Customer(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="customer_profile",
        help_text="Linked login account, if this customer has registered. Can be empty for customers known only from in-person business records.",
    )
    full_name = models.CharField(max_length=200)
    phone_number = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    is_verified = models.BooleanField(
        default=False,
        help_text="Whether this is a confirmed, recognized Arev Motors customer (as opposed to a lead/prospect).",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.full_name
