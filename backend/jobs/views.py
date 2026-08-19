from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from accounts.permissions import IsCustomer, IsWorker
from notifications.models import Notification
from .models import Job, JobApplication, SavedJob
from .serializers import (
    JobSerializer, JobCreateSerializer, JobApplicationSerializer, SavedJobSerializer
)


class JobViewSet(viewsets.ModelViewSet):
    queryset = Job.objects.select_related('contractor', 'category').prefetch_related('job_skills__skill').all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'job_type', 'salary_type', 'category', 'experience_required']
    search_fields = ['title', 'description', 'location']
    ordering_fields = ['budget', 'created_at', 'start_date']
    ordering = ['-created_at']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsCustomer()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return JobCreateSerializer
        return JobSerializer

    def perform_create(self, serializer):
        serializer.save(contractor=self.request.user)

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.query_params.get('my_jobs') and self.request.user.is_authenticated:
            return qs.filter(contractor=self.request.user)
        return qs

    @action(detail=True, methods=['post'], permission_classes=[IsWorker])
    def apply(self, request, pk=None):
        job = self.get_object()
        if job.status != 'open':
            return Response({'error': 'Job is not accepting applications.'}, status=400)
        existing = JobApplication.objects.filter(job=job, worker=request.user).first()
        if existing:
            return Response({'error': 'Already applied.'}, status=400)
        serializer = JobApplicationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(job=job, worker=request.user)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    @action(detail=True, methods=['post'], permission_classes=[IsWorker])
    def accept(self, request, pk=None):
        job = self.get_object()
        if job.status != 'open':
            return Response({'error': 'Job is not open for acceptance.'}, status=400)
        existing = JobApplication.objects.filter(job=job, worker=request.user).first()
        if existing:
            if existing.status == 'accepted':
                return Response({'error': 'You have already accepted this job.'}, status=400)
            else:
                existing.status = 'accepted'
                existing.save()
        else:
            existing = JobApplication.objects.create(
                job=job,
                worker=request.user,
                cover_message="Accepted the job directly.",
                status='accepted'
            )
        # Check if the needed workers count is met
        accepted_count = JobApplication.objects.filter(job=job, status='accepted').count()
        if accepted_count >= job.workers_needed:
            job.status = 'in_progress'
            job.save()

        # Notify the customer (job contractor) that a worker accepted their job
        worker_name = request.user.name or request.user.email
        Notification.objects.create(
            user=job.contractor,
            title='Worker Accepted Your Job',
            message=f'{worker_name} has accepted your job "{job.title}". '
                    f'You now have {accepted_count} worker(s) assigned.',
            type='application'
        )

        return Response(JobApplicationSerializer(existing).data, status=201)

    @action(detail=True, methods=['post'], permission_classes=[IsWorker])
    def save_job(self, request, pk=None):
        job = self.get_object()
        obj, created = SavedJob.objects.get_or_create(worker=request.user, job=job)
        if not created:
            obj.delete()
            return Response({'message': 'Job unsaved.'})
        return Response({'message': 'Job saved.'}, status=201)

    @action(detail=True, methods=['get'], permission_classes=[IsCustomer])
    def applications(self, request, pk=None):
        job = self.get_object()
        if job.contractor != request.user:
            return Response({'error': 'Unauthorized'}, status=403)
        apps = JobApplication.objects.filter(job=job).select_related('worker')
        return Response(JobApplicationSerializer(apps, many=True).data)


class JobApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = JobApplicationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'job']
    ordering = ['-applied_at']

    def get_queryset(self):
        user = self.request.user
        if user.role == 'worker':
            return JobApplication.objects.filter(worker=user).select_related('job', 'worker')
        elif user.role == 'customer':
            return JobApplication.objects.filter(job__contractor=user).select_related('job', 'worker')
        return JobApplication.objects.all()

    @action(detail=True, methods=['patch'], permission_classes=[IsCustomer])
    def update_status(self, request, pk=None):
        from django.db import transaction
        from payments.models import Payment
        from contractors.models import CustomerProfile
        from django.utils import timezone

        app = self.get_object()
        new_status = request.data.get('status')
        if new_status not in ['accepted', 'rejected']:
            return Response({'error': 'Invalid status.'}, status=400)
            
        if new_status == 'accepted':
            job = app.job
            if job.status != 'open':
                return Response({'error': 'This job is already in progress or completed.'}, status=400)
                
            customer = job.contractor
            try:
                customer_profile = customer.customer_profile
            except CustomerProfile.DoesNotExist:
                return Response({'error': 'Customer profile does not exist.'}, status=400)
                
            budget = job.budget
            if customer_profile.wallet_balance < budget:
                return Response({'error': 'Insufficient wallet balance to accept this proposal. Please add money to your wallet.'}, status=400)
                
            with transaction.atomic():
                # Deduct customer wallet
                customer_profile.wallet_balance -= budget
                customer_profile.save()
                
                # Update statuses
                app.status = 'accepted'
                app.save()
                
                job.status = 'in_progress'
                job.save()
                
                # Create a payment ledger record as escrow/pending
                Payment.objects.update_or_create(
                    transaction_id=f"JOB-{job.id}",
                    defaults={
                        'job': job,
                        'payer': customer,
                        'receiver': app.worker,
                        'amount': budget,
                        'payment_method': 'card', # online escrow
                        'payment_status': 'pending',
                        'paid_at': None
                    }
                )
                
            return Response(JobApplicationSerializer(app).data)
            
        # If rejected
        app.status = new_status
        app.save()
        return Response(JobApplicationSerializer(app).data)

    @action(detail=True, methods=['patch'], permission_classes=[IsWorker])
    def worker_update_status(self, request, pk=None):
        """Allow workers to mark their own application as in_progress, completed, or withdrawn."""
        app = self.get_object()
        if app.worker != request.user:
            return Response({'error': 'You can only update your own applications.'}, status=403)
        new_status = request.data.get('status')
        WORKER_ALLOWED = ['in_progress', 'completed', 'withdrawn']
        if new_status not in WORKER_ALLOWED:
            return Response(
                {'error': f'Invalid status. Allowed: {", ".join(WORKER_ALLOWED)}'},
                status=400
            )
        # Can only progress from accepted or in_progress
        if app.status not in ['accepted', 'in_progress']:
            return Response(
                {'error': f'Cannot change status from "{app.status}".'},
                status=400
            )
        app.status = new_status
        app.save()
        return Response(JobApplicationSerializer(app).data)


class SavedJobViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = SavedJobSerializer
    permission_classes = [IsWorker]

    def get_queryset(self):
        return SavedJob.objects.filter(worker=self.request.user).select_related('job')
