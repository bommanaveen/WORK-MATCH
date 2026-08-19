from django.contrib import admin
from .models import Review

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['id', 'reviewer', 'reviewed_user', 'job', 'rating', 'created_at']
    list_filter = ['rating']
