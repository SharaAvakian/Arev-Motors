from django.contrib import admin

from .models import Brand, Vehicle, VehicleImage, VehicleModel


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ("name",)
    search_fields = ("name",)


@admin.register(VehicleModel)
class VehicleModelAdmin(admin.ModelAdmin):
    list_display = ("brand", "name")
    list_filter = ("brand",)
    search_fields = ("name",)


class VehicleImageInline(admin.TabularInline):
    model = VehicleImage
    extra = 1


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ("vin", "model", "year", "status", "owner")
    list_filter = ("status", "model__brand")
    search_fields = ("vin", "owner__full_name")
    inlines = [VehicleImageInline]
