from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from .models import Chat
from .serializers import ChatSerializer


class ChatViewSet(viewsets.ModelViewSet):
    serializer_class = ChatSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'delete']

    def get_queryset(self):
        user = self.request.user
        other_user = self.request.query_params.get('user_id')
        if other_user:
            return Chat.objects.filter(
                Q(sender=user, receiver_id=other_user) |
                Q(sender_id=other_user, receiver=user)
            ).select_related('sender', 'receiver')
        return Chat.objects.filter(
            Q(sender=user) | Q(receiver=user)
        ).select_related('sender', 'receiver')

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

    @action(detail=False, methods=['post'])
    def mark_seen(self, request):
        sender_id = request.data.get('sender_id')
        Chat.objects.filter(receiver=request.user, sender_id=sender_id, is_seen=False).update(is_seen=True)
        return Response({'message': 'Messages marked as seen.'})

    @action(detail=False, methods=['get'])
    def conversations(self, request):
        """Get list of unique conversation partners."""
        from django.db.models import Max
        user = request.user
        messages = Chat.objects.filter(
            Q(sender=user) | Q(receiver=user)
        ).order_by('-created_at')
        seen_users = set()
        convos = []
        for msg in messages:
            other = msg.receiver if msg.sender == user else msg.sender
            if other.id not in seen_users:
                seen_users.add(other.id)
                convos.append({'user_id': other.id, 'name': other.name, 'last_message': msg.message, 'created_at': msg.created_at})
        return Response(convos)
