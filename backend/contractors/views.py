from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from accounts.permissions import IsCustomer
from .models import CustomerProfile
from .serializers import CustomerProfileSerializer, CustomerProfileUpdateSerializer


class CustomerProfileViewSet(viewsets.ModelViewSet):
    queryset = CustomerProfile.objects.select_related('user').all()
    serializer_class = CustomerProfileSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__name', 'company_name', 'office_address']
    ordering_fields = ['rating', 'created_at']
    ordering = ['-rating']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        if self.action in ['update', 'partial_update', 'me']:
            return CustomerProfileUpdateSerializer
        return CustomerProfileSerializer

    @action(detail=False, methods=['get', 'put', 'patch'], permission_classes=[IsCustomer])
    def me(self, request):
        profile, _ = CustomerProfile.objects.get_or_create(user=request.user)
        if request.method == 'GET':
            return Response(CustomerProfileSerializer(profile).data)
        serializer = CustomerProfileUpdateSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(CustomerProfileSerializer(profile).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
