from django.contrib import admin

from .models import Part, Supplier


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ("name", "contact_phone", "contact_email")
    search_fields = ("name",)


@admin.register(Part)
class PartAdmin(admin.ModelAdmin):
    list_display = ("part_number", "name", "sale_price", "quantity_in_stock", "supplier")
    list_filter = ("has_warranty", "is_reclaimable", "supplier")
    search_fields = ("part_number", "name")
    filter_horizontal = ("compatible_models",)
