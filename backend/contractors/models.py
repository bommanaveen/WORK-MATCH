from django.db import models
from django.conf import settings


class CustomerProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='customer_profile')
    company_name = models.CharField(max_length=255, blank=True)
    company_description = models.TextField(blank=True)
    gst_number = models.CharField(max_length=20, blank=True)
    office_address = models.TextField(blank=True)
    website = models.URLField(blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.00)
    total_reviews = models.PositiveIntegerField(default=0)
    wallet_balance = models.DecimalField(max_digits=10, decimal_places=2, default=1250.00)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'customer_profiles'

    def __str__(self):
        return f"Customer: {self.user.name} - {self.company_name}"
