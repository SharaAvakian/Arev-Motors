from django.contrib import admin

from .models import Notification, Task


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ("title", "assigned_to", "status", "due_date", "related_object")
    list_filter = ("status",)
    search_fields = ("title",)


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("message", "recipient_user", "recipient_customer", "is_read", "created_at")
    list_filter = ("is_read",)
