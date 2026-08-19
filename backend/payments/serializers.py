from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    payer_name = serializers.ReadOnlyField(source='payer.name')
    receiver_name = serializers.ReadOnlyField(source='receiver.name')
    job_title = serializers.ReadOnlyField(source='job.title')

    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['payer', 'payment_status', 'paid_at', 'created_at']
