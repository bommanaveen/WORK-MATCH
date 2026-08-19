from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Booking

User = get_user_model()

class BookingSerializer(serializers.ModelSerializer):
    customer_name = serializers.ReadOnlyField(source='customer.name')
    customer_phone = serializers.ReadOnlyField(source='customer.phone')
    worker_name = serializers.ReadOnlyField(source='worker.name')
    category_name = serializers.ReadOnlyField(source='category.name')

    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['customer', 'created_at', 'updated_at']

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        
        # Support both original names and frontend-expected names
        rep['service'] = instance.service_name
        rep['bookingId'] = instance.booking_id
        
        # Format price representation
        try:
            rep['price'] = f"₹{float(instance.price):.0f}"
        except:
            rep['price'] = f"₹{instance.price}"
            
        rep['paymentType'] = 'Payment Online' if instance.payment_method == 'online' else 'Cash on Service'
        
        if instance.worker:
            rep['workerName'] = instance.worker.name
            rep['workerRole'] = instance.service_name
            rep['workerPhone'] = instance.worker.phone if instance.worker.phone else '+91 99999 99999'
            
            # Fetch real worker profile data
            try:
                from workers.models import WorkerProfile
                profile, _ = WorkerProfile.objects.get_or_create(user=instance.worker)
                rep['workerRating'] = str(profile.rating)
                rep['workerReviews'] = str(profile.total_reviews)
                rep['workerExp'] = f"{profile.experience_years} Years Exp." if profile.experience_years else "1+ Years Exp."
            except Exception:
                rep['workerRating'] = '4.8'
                rep['workerReviews'] = '230'
                rep['workerExp'] = '5+ Years Exp.'

            # Fetch worker profile image
            try:
                if instance.worker.profile_image:
                    request = self.context.get('request')
                    if request:
                        rep['workerImage'] = request.build_absolute_uri(instance.worker.profile_image.url)
                    else:
                        rep['workerImage'] = f"http://127.0.0.1:8000{instance.worker.profile_image.url}"
                else:
                    rep['workerImage'] = None
            except Exception:
                rep['workerImage'] = None
        else:
            rep['workerName'] = 'Assigned Expert'
            rep['workerRole'] = instance.service_name
            rep['workerRating'] = '4.8'
            rep['workerReviews'] = '230'
            rep['workerExp'] = '5+ Years Exp.'
            rep['workerImage'] = None
            rep['workerPhone'] = ''
            
        return rep
