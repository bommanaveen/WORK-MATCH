import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.tokens import AccessToken
from accounts.models import User
from .models import Chat
from .serializers import ChatSerializer

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Extract query parameters
        query_string = self.scope.get('query_string', b'').decode()
        params = {}
        if query_string:
            params = dict(x.split('=') for x in query_string.split('&') if '=' in x)
        token = params.get('token')

        self.user = await self.get_user(token)

        if self.user.is_anonymous:
            await self.close(code=4003)  # Unauthorized
        else:
            self.room_group_name = f"user_{self.user.id}"
            # Join room group
            await self.channel_layer.group_add(
                self.room_group_name,
                self.channel_name
            )
            await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            # Leave room group
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    # Receive message from WebSocket
    async def receive(self, text_data):
        data = json.loads(text_data)
        receiver_id = data.get('receiver_id')
        message = data.get('message')
        message_type = data.get('message_type', 'text')

        if not receiver_id or not message:
            return

        # Save to database
        chat_msg = await self.save_message(self.user.id, receiver_id, message, message_type)

        # Broadcast to receiver and sender groups
        payload = {
            'type': 'chat_message',
            'message': ChatSerializer(chat_msg).data
        }

        # Send to receiver group
        await self.channel_layer.group_send(
            f"user_{receiver_id}",
            payload
        )
        # Send to sender group (self)
        if int(receiver_id) != self.user.id:
            await self.channel_layer.group_send(
                f"user_{self.user.id}",
                payload
            )

    # Receive message from room group
    async def chat_message(self, event):
        message = event['message']
        # Send message to WebSocket
        await self.send(text_data=json.dumps(message))

    @database_sync_to_async
    def get_user(self, token):
        if not token:
            return AnonymousUser()
        try:
            access_token = AccessToken(token)
            user = User.objects.get(id=access_token['user_id'])
            return user
        except Exception:
            return AnonymousUser()

    @database_sync_to_async
    def save_message(self, sender_id, receiver_id, message, message_type):
        sender = User.objects.get(id=sender_id)
        receiver = User.objects.get(id=receiver_id)
        return Chat.objects.create(
            sender=sender,
            receiver=receiver,
            message=message,
            message_type=message_type
        )
