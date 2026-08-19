from django.db import models
from django.conf import settings
from workers.models import Category, Skill


class Job(models.Model):
    SALARY_TYPE_CHOICES = [('fixed', 'Fixed'), ('hourly', 'Hourly'), ('daily', 'Daily')]
    JOB_TYPE_CHOICES = [('full_time', 'Full Time'), ('part_time', 'Part Time'), ('contract', 'Contract'), ('daily', 'Daily Wage')]
    STATUS_CHOICES = [('open', 'Open'), ('in_progress', 'In Progress'), ('completed', 'Completed'), ('cancelled', 'Cancelled')]
    EXP_CHOICES = [('none', 'No Experience'), ('1_2', '1-2 Years'), ('3_5', '3-5 Years'), ('5_plus', '5+ Years')]

    contractor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='posted_jobs')
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name='jobs')
    title = models.CharField(max_length=255)
    description = models.TextField()
    location = models.CharField(max_length=255)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    salary_type = models.CharField(max_length=20, choices=SALARY_TYPE_CHOICES, default='daily')
    budget = models.DecimalField(max_digits=10, decimal_places=2)
    workers_needed = models.PositiveIntegerField(default=1)
    experience_required = models.CharField(max_length=20, choices=EXP_CHOICES, default='none')
    job_type = models.CharField(max_length=20, choices=JOB_TYPE_CHOICES, default='daily')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'jobs'
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class JobSkill(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='job_skills')
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE, related_name='job_skills')

    class Meta:
        db_table = 'job_skills'
        unique_together = ['job', 'skill']


class JobApplication(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'), ('accepted', 'Accepted'),
        ('rejected', 'Rejected'), ('withdrawn', 'Withdrawn'),
        ('in_progress', 'In Progress'), ('completed', 'Completed'),
    ]

    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='applications')
    worker = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='applications')
    cover_message = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    applied_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'job_applications'
        unique_together = ['job', 'worker']
        ordering = ['-applied_at']

    def __str__(self):
        return f"{self.worker.name} → {self.job.title}"


class SavedJob(models.Model):
    worker = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='saved_jobs')
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='saved_by')
    saved_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'saved_jobs'
        unique_together = ['worker', 'job']
