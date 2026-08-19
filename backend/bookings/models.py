from django.db import models
from django.conf import settings
from workers.models import Category

class Booking(models.Model):
    STATUS_CHOICES = [
        ('upcoming', 'Upcoming'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled')
    ]

    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookings_made')
    worker = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='bookings_received')
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True, related_name='bookings')
    
    service_name = models.CharField(max_length=255)
    booking_id = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, default='')
    address = models.CharField(max_length=255)
    date = models.DateField()
    time_slot = models.CharField(max_length=100, default='10:00 AM')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='upcoming')
    payment_method = models.CharField(max_length=50, default='cash')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'bookings'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.booking_id} - {self.service_name} for {self.customer.name}"
