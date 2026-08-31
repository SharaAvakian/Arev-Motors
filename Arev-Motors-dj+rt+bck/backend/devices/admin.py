from django.contrib import admin

from .models import Device, TelemetryReading


class TelemetryReadingInline(admin.TabularInline):
    model = TelemetryReading
    extra = 0
    readonly_fields = ("recorded_at",)


@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_display = ("identifier", "vehicle", "is_active", "subscription_expires_at")
    list_filter = ("is_active",)
    search_fields = ("identifier", "vehicle__vin")
    inlines = [TelemetryReadingInline]


@admin.register(TelemetryReading)
class TelemetryReadingAdmin(admin.ModelAdmin):
    list_display = ("device", "kind", "recorded_at")
    list_filter = ("kind",)
