from django.contrib import admin

from .models import PartUsed, Service, WorkOrder


class PartUsedInline(admin.TabularInline):
    model = PartUsed
    extra = 1


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "kind", "base_price")
    list_filter = ("kind",)
    search_fields = ("name",)


@admin.register(WorkOrder)
class WorkOrderAdmin(admin.ModelAdmin):
    list_display = ("id", "vehicle", "service", "status", "handled_by", "customer_charge", "created_at")
    list_filter = ("status", "service")
    search_fields = ("vehicle__vin",)
    inlines = [PartUsedInline]
