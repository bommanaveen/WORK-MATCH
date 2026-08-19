import os
import random
import django
from faker import Faker
from decimal import Decimal
from datetime import timedelta
from django.utils import timezone

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'workmatch_backend.settings')
django.setup()

from accounts.models import User
from workers.models import Category, Skill, WorkerProfile, WorkerSkill, Document
from contractors.models import CustomerProfile
from jobs.models import Job, JobSkill, JobApplication, SavedJob
from reviews.models import Review
from chats.models import Chat
from notifications.models import Notification
from payments.models import Payment
from subscriptions.models import Subscription

fake = Faker()

def populate(n=100):
    print("Clearing existing data...")
    # Delete non-admin users and categories (cascades to profiles, skills, jobs, applications, chats, payments, etc.)
    User.objects.exclude(is_staff=True).delete()
    Category.objects.all().delete()
    print("Database cleared. Starting population of new test data...")

    # 1. Categories
    categories = []
    cat_names = ['Construction', 'Plumbing', 'Electrical', 'Carpentry', 'Painting', 'Cleaning', 'Gardening', 'Delivery', 'Masonry', 'Welding', 'Home Appliances', 'Drivers', 'AC Repair']
    for name in cat_names:
        cat, _ = Category.objects.get_or_create(name=name, defaults={'description': fake.text(max_nb_chars=100), 'icon': 'briefcase'})
        categories.append(cat)
    print("Categories created.")

    # 2. Skills
    skills = []
    for cat in categories:
        for _ in range(5):
            skill = Skill.objects.create(name=fake.job(), category=cat)
            skills.append(skill)
    print("Skills created.")

    # 3. Users (Workers & Customers)
    workers = []
    customers = []
    
    for i in range(n):
        # Create Worker
        w_user = User.objects.create(
            email=f'worker{i}@example.com',
            name=fake.name(),
            phone=fake.phone_number()[:15],
            role='worker',
            is_verified=True
        )
        w_user.set_password('password123')
        w_user.save()
        workers.append(w_user)

        # Create Customer
        c_user = User.objects.create(
            email=f'customer{i}@example.com',
            name=fake.name(),
            phone=fake.phone_number()[:15],
            role='customer',
            is_verified=True
        )
        c_user.set_password('password123')
        c_user.save()
        customers.append(c_user)
    print("Users created.")

    # 4. Profiles
    for w in workers:
        wp = WorkerProfile.objects.create(
            user=w,
            bio=fake.text(),
            experience_years=random.randint(1, 15),
            hourly_rate=Decimal(random.randint(200, 1000)),
            location=fake.city(),
            latitude=Decimal(random.uniform(18.4, 18.65)),
            longitude=Decimal(random.uniform(73.7, 73.95)),
            rating=Decimal(random.uniform(3.5, 5.0)).quantize(Decimal('0.00')),
            total_reviews=random.randint(0, 20)
        )
        # Add random skills
        selected_skills = random.sample(skills, k=random.randint(2, 5))
        for s in selected_skills:
            WorkerSkill.objects.create(worker=wp, skill=s, experience_level=random.choice(['beginner', 'intermediate', 'expert']))
    
    for c in customers:
        CustomerProfile.objects.create(
            user=c,
            company_name=fake.company(),
            company_description=fake.catch_phrase(),
            gst_number=f"29{fake.bothify(text='??######?#Z?')}".upper(),
            office_address=fake.address()
        )
    print("Profiles created.")

    # 5. Jobs
    all_jobs = []
    for c in customers:
        job = Job.objects.create(
            contractor=c,
            category=random.choice(categories),
            title=f"Need {fake.job()} for {fake.company()}",
            description=fake.paragraph(),
            location=fake.city(),
            latitude=Decimal(random.uniform(18.4, 18.65)),
            longitude=Decimal(random.uniform(73.7, 73.95)),
            salary_type=random.choice(['daily', 'fixed', 'hourly']),
            budget=Decimal(random.randint(1000, 50000)),
            workers_needed=random.randint(1, 5),
            experience_required=random.choice(['none', '1_2', '3_5', '5_plus']),
            status='open',
            start_date=timezone.now().date() + timedelta(days=random.randint(1, 10))
        )
        all_jobs.append(job)
        # Add Job Skills
        selected_job_skills = random.sample(skills, k=random.randint(1, 3))
        for s in selected_job_skills:
            JobSkill.objects.create(job=job, skill=s)
    print("Jobs created.")

    # 6. Applications
    for job in all_jobs:
        applicants = random.sample(workers, k=random.randint(1, 4))
        for app_user in applicants:
            JobApplication.objects.create(
                job=job,
                worker=app_user,
                cover_message=fake.sentence(),
                status=random.choice(['pending', 'accepted', 'rejected'])
            )
    print("Applications created.")

    # 7. Reviews
    created_reviews = set()
    for i in range(n):
        for _ in range(100):
            job = random.choice(all_jobs)
            reviewed_user = random.choice(workers)
            combo = (job.id, job.contractor.id, reviewed_user.id)
            if combo not in created_reviews:
                Review.objects.create(
                    job=job,
                    reviewer=job.contractor,
                    reviewed_user=reviewed_user,
                    rating=random.randint(3, 5),
                    comment=fake.sentence()
                )
                created_reviews.add(combo)
                break
    print("Reviews created.")

    # 8. Chats
    for i in range(n):
        sender = random.choice(workers + customers)
        receiver = random.choice([u for u in (workers + customers) if u != sender])
        Chat.objects.create(
            sender=sender,
            receiver=receiver,
            message=fake.sentence()
        )
    print("Chats created.")

    # 9. Notifications
    for i in range(n):
        Notification.objects.create(
            user=random.choice(workers + customers),
            title=fake.word().capitalize(),
            message=fake.sentence(),
            type=random.choice(['job', 'application', 'chat', 'payment'])
        )
    print("Notifications created.")

    # 10. Payments
    for i in range(n):
        job = random.choice(all_jobs)
        Payment.objects.create(
            job=job,
            payer=job.contractor,
            receiver=random.choice(workers),
            amount=Decimal(random.randint(500, 5000)),
            payment_status='completed',
            paid_at=timezone.now()
        )
    print("Payments created.")

    # 11. Subscriptions
    for u in random.sample(workers + customers, k=n):
        Subscription.objects.create(
            user=u,
            plan_name=random.choice(['pro', 'enterprise']),
            price=Decimal(random.randint(499, 2999)),
            start_date=timezone.now().date(),
            end_date=timezone.now().date() + timedelta(days=30),
            status='active'
        )
    print("Subscriptions created.")

    print("\nDONE! Database populated successfully.")

if __name__ == "__main__":
    populate(50)
