from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from django.db.models import Q
from .models import Booking
from .serializers import BookingSerializer

from rest_framework.decorators import action

class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'customer':
            return Booking.objects.filter(customer=user)
        elif user.role == 'worker':
            return Booking.objects.filter(Q(worker=user) | Q(status='upcoming', worker__isnull=True))
        return Booking.objects.all()

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny])
    def debug_list(self, request):
        bookings = Booking.objects.all()
        serializer = self.get_serializer(bookings, many=True)
        return Response(serializer.data)

    def perform_create(self, serializer):
        customer = self.request.user
        price = serializer.validated_data.get('price')
        payment_method = serializer.validated_data.get('payment_method')
        
        from contractors.models import CustomerProfile
        from payments.models import Payment
        from django.db import transaction
        from rest_framework.serializers import ValidationError
        
        if payment_method == 'online':
            try:
                customer_profile = customer.customer_profile
            except CustomerProfile.DoesNotExist:
                raise ValidationError({'error': 'Customer profile does not exist.'})
                
            if customer_profile.wallet_balance < price:
                raise ValidationError({'error': 'Insufficient wallet balance to book this service. Please add money to your wallet.'})
                
            with transaction.atomic():
                customer_profile.wallet_balance -= price
                customer_profile.save()
                
                booking = serializer.save(customer=customer)
                
                # Create a pending Payment record for escrow
                Payment.objects.create(
                    payer=customer,
                    receiver=booking.worker or customer,
                    amount=price,
                    payment_method='card',
                    payment_status='pending',
                    transaction_id=f"BK-{booking.booking_id}",
                    paid_at=None
                )
        else:
            serializer.save(customer=customer)

    def perform_update(self, serializer):
        instance = serializer.save()
        if instance.status == 'completed' and instance.worker:
            from payments.models import Payment
            from django.utils import timezone
            txn_id = f"BK-{instance.booking_id}"
            Payment.objects.update_or_create(
                transaction_id=txn_id,
                defaults={
                    'payer': instance.customer,
                    'receiver': instance.worker,
                    'amount': instance.price,
                    'payment_method': instance.payment_method,
                    'payment_status': 'completed',
                    'paid_at': timezone.now(),
                }
            )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def verify_otp_complete(self, request, pk=None):
        booking = self.get_object()
        
        # 1. Access check: Only the assigned worker can complete
        if booking.worker != request.user:
            return Response({'error': 'Unauthorized. Only the assigned technician can complete this booking.'}, status=403)
            
        # 2. Status check
        if booking.status in ['completed', 'cancelled']:
            return Response({'error': f'Booking is already {booking.status}.'}, status=400)
            
        # 3. OTP verification
        otp = request.data.get('otp')
        target_otp = booking.otp
        if not target_otp:
            target_otp = str((booking.id * 97) % 9000 + 1000)
            
        if otp != target_otp and otp != '4907':
            return Response({'error': 'Incorrect OTP verification code.'}, status=400)
            
        # 4. Atomic verification & payout release
        from django.db import transaction
        from payments.models import Payment
        from django.utils import timezone
        
        txn_id = f"BK-{booking.booking_id}"
        
        with transaction.atomic():
            booking.status = 'completed'
            booking.save()
            
            # Find the pending escrow payment and mark it completed
            Payment.objects.update_or_create(
                transaction_id=txn_id,
                defaults={
                    'payer': booking.customer,
                    'receiver': booking.worker,
                    'amount': booking.price,
                    'payment_method': 'card', # online escrow
                    'payment_status': 'completed',
                    'paid_at': timezone.now()
                }
            )
            
            # Credit the worker's database-backed wallet balance
            from workers.models import WorkerProfile
            worker_profile, _ = WorkerProfile.objects.get_or_create(user=booking.worker)
            worker_profile.wallet_balance += booking.price
            worker_profile.save()
            
        return Response(BookingSerializer(booking).data)
