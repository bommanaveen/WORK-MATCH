from django.contrib import admin
from .models import Chat

@admin.register(Chat)
class ChatAdmin(admin.ModelAdmin):
    list_display = ['id', 'sender', 'receiver', 'message_type', 'is_seen', 'created_at']
    list_filter = ['message_type', 'is_seen']
