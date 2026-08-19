from rest_framework import serializers
from .models import Subscription, AdminLog


class SubscriptionSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.name')

    class Meta:
        model = Subscription
        fields = '__all__'
        read_only_fields = ['user', 'created_at']


class AdminLogSerializer(serializers.ModelSerializer):
    admin_name = serializers.ReadOnlyField(source='admin.name')

    class Meta:
        model = AdminLog
        fields = '__all__'
        read_only_fields = ['admin', 'created_at']
