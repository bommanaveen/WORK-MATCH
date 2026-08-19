from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import CategoryViewSet, SkillViewSet, WorkerProfileViewSet, DocumentViewSet

router = DefaultRouter()
router.register('categories', CategoryViewSet, basename='category')
router.register('skills', SkillViewSet, basename='skill')
router.register('workerprofile', WorkerProfileViewSet, basename='workerprofile')
router.register('documents', DocumentViewSet, basename='document')

urlpatterns = [
    path('', include(router.urls)),
]
