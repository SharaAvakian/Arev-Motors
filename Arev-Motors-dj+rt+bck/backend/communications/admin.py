from django.contrib import admin

from .models import Conversation, Message


class MessageInline(admin.TabularInline):
    model = Message
    extra = 1


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ("id", "channel", "customer", "is_open", "created_at")
    list_filter = ("channel", "is_open")
    search_fields = ("customer__full_name", "external_id")
    inlines = [MessageInline]
