from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenBlacklistView
from .models import User
from .serializers import (
    RegisterSerializer, LoginSerializer, UserSerializer,
    UserUpdateSerializer, ChangePasswordSerializer
)

# Auto migration check for withdrawn_amount, wallet_balance, & response_rate
try:
    from django.db import connection
    with connection.cursor() as cursor:
        cursor.execute("SHOW COLUMNS FROM worker_profiles LIKE 'withdrawn_amount'")
        if not cursor.fetchone():
            cursor.execute("ALTER TABLE worker_profiles ADD COLUMN withdrawn_amount DECIMAL(10, 2) DEFAULT 0.00")
            print("[Migration] Added column withdrawn_amount to worker_profiles table successfully.")
            
        cursor.execute("SHOW COLUMNS FROM worker_profiles LIKE 'wallet_balance'")
        if not cursor.fetchone():
            cursor.execute("ALTER TABLE worker_profiles ADD COLUMN wallet_balance DECIMAL(10, 2) DEFAULT 0.00")
            print("[Migration] Added column wallet_balance to worker_profiles table successfully.")

        cursor.execute("SHOW COLUMNS FROM worker_profiles LIKE 'response_rate'")
        if not cursor.fetchone():
            cursor.execute("ALTER TABLE worker_profiles ADD COLUMN response_rate INT DEFAULT 95")
            print("[Migration] Added column response_rate to worker_profiles table successfully.")
            
        cursor.execute("SHOW COLUMNS FROM customer_profiles LIKE 'wallet_balance'")
        if not cursor.fetchone():
            cursor.execute("ALTER TABLE customer_profiles ADD COLUMN wallet_balance DECIMAL(10, 2) DEFAULT 1250.00")
            print("[Migration] Added column wallet_balance to customer_profiles table successfully.")
except Exception as e:
    print(f"[Migration] Database schema migration error: {e}")


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        # Support both web and mobile roles
        data = request.data.copy()
        if data.get('role') in ['employer', 'contractor']:
            data['role'] = 'customer'
        if 'full_name' in data and 'name' not in data:
            data['name'] = data['full_name']

        serializer = RegisterSerializer(data=data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Save profile data based on role
            if user.role == 'worker':
                try:
                    from workers.models import WorkerProfile
                    profile, _ = WorkerProfile.objects.get_or_create(user=user)
                    if 'skills' in request.data:
                        profile.skills_summary = request.data['skills']
                    if 'experience' in request.data:
                        import re
                        exp_str = request.data['experience']
                        digits = re.findall(r'\d+', exp_str)
                        if digits:
                            profile.experience_years = int(digits[0])
                    if 'location' in request.data:
                        profile.location = request.data['location']
                    profile.save()
                except Exception as e:
                    print(f"Error saving worker profile during registration: {e}")
            elif user.role == 'customer':
                try:
                    from contractors.models import CustomerProfile
                    profile, _ = CustomerProfile.objects.get_or_create(user=user)
                    if 'company_name' in request.data:
                        profile.company_name = request.data['company_name']
                    if 'company_address' in request.data:
                        profile.office_address = request.data['company_address']
                    if 'business_type' in request.data:
                        profile.company_description = request.data['business_type']
                    profile.save()
                except Exception as e:
                    print(f"Error saving customer profile during registration: {e}")

            tokens = get_tokens_for_user(user)
            return Response({
                'message': 'Registration successful.',
                'user': UserSerializer(user, context={'request': request}).data,
                'tokens': tokens,
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            tokens = get_tokens_for_user(user)
            return Response({
                'message': 'Login successful.',
                'user': UserSerializer(user, context={'request': request}).data,
                'tokens': tokens,
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data['refresh']
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)
        except Exception:
            return Response({'error': 'Invalid token.'}, status=status.HTTP_400_BAD_REQUEST)


class MeView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        serializer = UserUpdateSerializer(
            request.user, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(request.user, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data, context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'Password updated successfully.'})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        otp_type = request.data.get('type', 'register') # 'register' or 'reset'
        
        if not email:
            return Response({'email': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)
        
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        email_exists = User.objects.filter(email=email).exists()
        
        if otp_type == 'register' and email_exists:
            return Response({'email': 'Email is already registered.'}, status=status.HTTP_400_BAD_REQUEST)
        elif otp_type == 'reset' and not email_exists:
            return Response({'email': 'No account found with this email.'}, status=status.HTTP_404_NOT_FOUND)

        import random
        otp = str(random.randint(100000, 999999))
        
        from .models import OTPVerification
        OTPVerification.objects.update_or_create(
            email=email,
            defaults={'otp': otp}
        )

        from django.core.mail import send_mail
        from django.conf import settings
        from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@workmatch.com')
        
        subject = 'WorkMatch Account Verification Code' if otp_type == 'register' else 'WorkMatch Password Reset Code'
        msg_text = f'Your WorkMatch verification code is: {otp}\nThis code will expire in 5 minutes.'
        
        try:
            send_mail(
                subject=subject,
                message=msg_text,
                from_email=from_email,
                recipient_list=[email],
                fail_silently=False,
            )
        except Exception as e:
            print(f"Error sending email: {e}")
            # Still succeed for local testing if SMTP config is not fully set up yet
        
        return Response({'message': 'Verification code sent successfully.'}, status=status.HTTP_200_OK)


class ForgotPasswordResetView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        otp = request.data.get('otp')
        password = request.data.get('password')
        password2 = request.data.get('password2')

        if not email or not otp or not password or not password2:
            return Response({'error': 'All fields (email, otp, password, password2) are required.'}, status=status.HTTP_400_BAD_REQUEST)

        if password != password2:
            return Response({'password': 'Passwords do not match.'}, status=status.HTTP_400_BAD_REQUEST)

        if len(password) < 8:
            return Response({'password': 'Password must be at least 8 characters long.'}, status=status.HTTP_400_BAD_REQUEST)

        # Verify OTP
        from .models import OTPVerification
        try:
            otp_record = OTPVerification.objects.get(email=email)
            if otp_record.otp != otp:
                return Response({'otp': 'Incorrect verification code.'}, status=status.HTTP_400_BAD_REQUEST)
        except OTPVerification.DoesNotExist:
            return Response({'otp': 'No verification code found for this email.'}, status=status.HTTP_400_BAD_REQUEST)

        # Update password
        try:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            user = User.objects.get(email=email)
            user.set_password(password)
            user.save()
            # Clean up verification code
            otp_record.delete()
            return Response({'message': 'Password reset successful.'}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        otp = request.data.get('otp')
        
        if not email or not otp:
            return Response({'error': 'Email and OTP code are required.'}, status=status.HTTP_400_BAD_REQUEST)
            
        from .models import OTPVerification
        try:
            otp_record = OTPVerification.objects.get(email=email)
            if otp_record.otp == otp:
                return Response({'message': 'OTP verification code is valid.'}, status=status.HTTP_200_OK)
            return Response({'otp': 'Incorrect verification code.'}, status=status.HTTP_400_BAD_REQUEST)
        except OTPVerification.DoesNotExist:
            return Response({'otp': 'No verification code found for this email. Send code first.'}, status=status.HTTP_400_BAD_REQUEST)
