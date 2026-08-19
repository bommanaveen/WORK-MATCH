from rest_framework import serializers
from accounts.serializers import UserSerializer
from .models import Chat


class ChatSerializer(serializers.ModelSerializer):
    sender_name = serializers.ReadOnlyField(source='sender.name')
    receiver_name = serializers.ReadOnlyField(source='receiver.name')

    class Meta:
        model = Chat
        fields = '__all__'
        read_only_fields = ['sender', 'is_seen', 'created_at']
