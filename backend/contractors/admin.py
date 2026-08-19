from django.contrib import admin
from .models import CustomerProfile

@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'company_name', 'rating', 'created_at']
    search_fields = ['user__name', 'company_name', 'gst_number']
