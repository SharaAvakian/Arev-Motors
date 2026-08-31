from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("id", "work_order", "amount", "method", "received_by", "paid_at")
    list_filter = ("method",)
    search_fields = ("work_order__vehicle__vin",)
