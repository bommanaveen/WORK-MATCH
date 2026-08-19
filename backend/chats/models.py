from django.db import models
from django.conf import settings


class Chat(models.Model):
    MSG_TYPE_CHOICES = [('text', 'Text'), ('image', 'Image'), ('file', 'File')]

    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    receiver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='received_messages')
    message = models.TextField()
    message_type = models.CharField(max_length=10, choices=MSG_TYPE_CHOICES, default='text')
    is_seen = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'chats'
        ordering = ['created_at']

    def __str__(self):
        return f"{self.sender.name} → {self.receiver.name}: {self.message[:40]}"
