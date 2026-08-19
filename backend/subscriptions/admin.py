from django.contrib import admin
from .models import Subscription, AdminLog

@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'plan_name', 'price', 'start_date', 'end_date', 'status']
    list_filter = ['plan_name', 'status']

@admin.register(AdminLog)
class AdminLogAdmin(admin.ModelAdmin):
    list_display = ['id', 'admin', 'action', 'target_table', 'target_id', 'created_at']
