from rest_framework import viewsets, generics, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAuthenticatedOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from accounts.permissions import IsWorker, IsAdmin
from .models import WorkerProfile, WorkerSkill, Category, Skill, Document
from .serializers import (
    WorkerProfileSerializer, WorkerProfileUpdateSerializer,
    WorkerSkillSerializer, CategorySerializer, SkillSerializer, DocumentSerializer
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']


class SkillViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Skill.objects.select_related('category').all()
    serializer_class = SkillSerializer
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['category']
    search_fields = ['name']


class WorkerProfileViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticatedOrReadOnly]
    serializer_class = WorkerProfileSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]

    def get_queryset(self):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        # Auto-create profiles for worker users that lack one
        workers = User.objects.filter(role='worker')
        for w in workers:
            WorkerProfile.objects.get_or_create(user=w)
        return WorkerProfile.objects.select_related('user').prefetch_related('worker_skills__skill').all()
    filterset_fields = ['availability', 'location']
    search_fields = ['user__name', 'bio', 'skills_summary', 'location']
    ordering_fields = ['rating', 'hourly_rate', 'experience_years', 'created_at']
    ordering = ['-rating']



    def get_serializer_class(self):
        if self.action in ['update', 'partial_update']:
            return WorkerProfileUpdateSerializer
        return WorkerProfileSerializer

    @action(detail=False, methods=['get', 'put', 'patch'], permission_classes=[IsWorker])
    def me(self, request):
        profile, _ = WorkerProfile.objects.get_or_create(user=request.user)
        if request.method == 'GET':
            return Response(WorkerProfileSerializer(profile).data)
        serializer = WorkerProfileUpdateSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(WorkerProfileSerializer(profile).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], permission_classes=[IsWorker])
    def add_skill(self, request, pk=None):
        profile = self.get_object()
        if profile.user != request.user:
            return Response({'error': 'Unauthorized'}, status=403)
        serializer = WorkerSkillSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(worker=profile)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class DocumentViewSet(viewsets.ModelViewSet):
    serializer_class = DocumentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Document.objects.all()
        return Document.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
