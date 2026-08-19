from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import SubscriptionViewSet, AdminLogViewSet

router = DefaultRouter()
router.register('', SubscriptionViewSet, basename='subscription')
router.register('admin-logs', AdminLogViewSet, basename='admin-log')
urlpatterns = [path('', include(router.urls))]
