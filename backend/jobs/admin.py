from django.contrib import admin
from .models import Job, JobSkill, JobApplication, SavedJob

@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'contractor', 'status', 'job_type', 'budget', 'created_at']
    list_filter = ['status', 'job_type', 'salary_type', 'experience_required']
    search_fields = ['title', 'description', 'location', 'contractor__name']

@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = ['id', 'job', 'worker', 'status', 'applied_at']
    list_filter = ['status']

@admin.register(SavedJob)
class SavedJobAdmin(admin.ModelAdmin):
    list_display = ['id', 'worker', 'job', 'saved_at']

@admin.register(JobSkill)
class JobSkillAdmin(admin.ModelAdmin):
    list_display = ['id', 'job', 'skill']
