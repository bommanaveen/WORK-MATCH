import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'workmatch_backend.settings')
django.setup()

from accounts.models import User

def create_admin():
    email = 'admin@workmatch.com'
    password = 'adminpassword'
    name = 'WorkMatch Admin'

    if not User.objects.filter(email=email).exists():
        User.objects.create_superuser(email=email, name=name, password=password)
        print(f"Superuser created: {email} / {password}")
    else:
        print(f"Superuser {email} already exists.")

if __name__ == "__main__":
    create_admin()
