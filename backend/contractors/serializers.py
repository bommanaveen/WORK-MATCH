from rest_framework import serializers
from .models import CustomerProfile


class CustomerProfileSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.name')
    user_email = serializers.ReadOnlyField(source='user.email')
    user_image = serializers.ImageField(source='user.profile_image', read_only=True)

    class Meta:
        model = CustomerProfile
        fields = '__all__'
        read_only_fields = ['user', 'rating', 'total_reviews', 'created_at']


class CustomerProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerProfile
        exclude = ['user', 'rating', 'total_reviews', 'created_at']
