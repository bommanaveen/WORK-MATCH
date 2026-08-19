from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import JobViewSet, JobApplicationViewSet, SavedJobViewSet

router = DefaultRouter()
router.register('applications', JobApplicationViewSet, basename='application')
router.register('saved', SavedJobViewSet, basename='saved-job')
router.register('', JobViewSet, basename='job')

urlpatterns = [path('', include(router.urls))]
