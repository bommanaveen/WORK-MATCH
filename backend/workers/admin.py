from django.contrib import admin
from .models import Category, Skill, WorkerProfile, WorkerSkill, Document

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'created_at']
    search_fields = ['name']

@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'category']
    list_filter = ['category']
    search_fields = ['name']

@admin.register(WorkerProfile)
class WorkerProfileAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'availability', 'hourly_rate', 'rating', 'created_at']
    list_filter = ['availability']
    search_fields = ['user__name', 'user__email', 'location']

@admin.register(WorkerSkill)
class WorkerSkillAdmin(admin.ModelAdmin):
    list_display = ['id', 'worker', 'skill', 'experience_level']

@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'document_type', 'verification_status', 'uploaded_at']
    list_filter = ['document_type', 'verification_status']
