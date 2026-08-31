from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    is_employee = models.BooleanField(
        default=False,
        help_text="Internal Arev Motors staff account, as opposed to a public/customer-facing account.",
    )

    def __str__(self):
        return self.username
