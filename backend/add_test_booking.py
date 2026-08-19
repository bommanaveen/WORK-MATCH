import os
import django
from decimal import Decimal
from datetime import date

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'workmatch_backend.settings')
django.setup()

from accounts.models import User
from bookings.models import Booking
from contractors.models import CustomerProfile

def create_test_data():
    email = "test_customer@workmatch.com"
    password = "password12345"
    name = "Ravi Customer"
    phone = "+91 98765 43210"

    print("Checking if test customer user exists...")
    user, created = User.objects.get_or_create(
        email=email,
        defaults={
            'name': name,
            'phone': phone,
            'role': 'customer',
            'is_verified': True
        }
    )

    if created:
        user.set_password(password)
        user.save()
        print(f"Created customer user: {email}")
        
        # Create profile
        CustomerProfile.objects.get_or_create(
            user=user,
            defaults={
                'company_name': "Ravi Enterprises",
                'company_description': "Home Service Client",
                'office_address': "Adyar, Chennai"
            }
        )
        print("Customer profile created.")
    else:
        print(f"Customer user already exists: {email}")

    print("Adding a test booking to the MySQL database...")
    # Clean old test bookings for this user first
    Booking.objects.filter(customer=user, booking_id="#WM77777").delete()
    
    booking = Booking.objects.create(
        customer=user,
        service_name="AC Repair Service",
        booking_id="#WM77777",
        description="Urgent AC cooling repair and filter cleaning requested.",
        address="Flat 3A, Anna Nagar, Chennai",
        date=date(2026, 7, 28),
        time_slot="10:00 AM - 12:00 PM",
        price=Decimal("899.00"),
        payment_method="online",
        status="upcoming"
    )
    print(f"Successfully added test booking: {booking.booking_id} ({booking.service_name}) for customer {user.name}!")

if __name__ == "__main__":
    create_test_data()
