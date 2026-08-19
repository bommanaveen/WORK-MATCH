from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.ReadOnlyField(source='reviewer.name')
    reviewed_user_name = serializers.ReadOnlyField(source='reviewed_user.name')
    job_title = serializers.ReadOnlyField(source='job.title')

    class Meta:
        model = Review
        fields = '__all__'
        read_only_fields = ['reviewer', 'created_at']
