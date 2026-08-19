from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.utils import timezone
from .models import Payment
from .serializers import PaymentSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'patch']

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Payment.objects.all()
        return Payment.objects.filter(Q(payer=user) | Q(receiver=user))

    def perform_create(self, serializer):
        serializer.save(payer=self.request.user)

    @action(detail=True, methods=['patch'])
    def mark_completed(self, request, pk=None):
        payment = self.get_object()
        if payment.payer != request.user and request.user.role != 'admin':
            return Response({'error': 'Unauthorized'}, status=403)
        payment.payment_status = 'completed'
        payment.paid_at = timezone.now()
        payment.save()
        return Response(PaymentSerializer(payment).data)
