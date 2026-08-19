from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True)
    otp = serializers.CharField(write_only=True, required=False, allow_blank=True, allow_null=True)

    class Meta:
        model = User
        fields = ['name', 'email', 'phone', 'password', 'password2', 'role', 'otp']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        
        email = attrs.get('email')
        otp = attrs.get('otp')
        
        if not otp:
            raise serializers.ValidationError({'otp': 'Verification OTP is required.'})
            
        from .models import OTPVerification
        try:
            otp_record = OTPVerification.objects.get(email=email)
            if otp_record.otp != otp:
                raise serializers.ValidationError({'otp': 'Incorrect verification code.'})
        except OTPVerification.DoesNotExist:
            raise serializers.ValidationError({'otp': 'No verification code found for this email. Please send code first.'})
            
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2', None)
        otp = validated_data.pop('otp', None)
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.is_verified = True  # Automatically verified by default
        user.save()
        
        # Clean up the verification code
        if otp:
            from .models import OTPVerification
            OTPVerification.objects.filter(email=user.email).delete()
            
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(email=attrs['email'], password=attrs['password'])
        if not user:
            raise serializers.ValidationError('Invalid email or password.')
        if not user.is_active:
            raise serializers.ValidationError('Account is disabled.')
        attrs['user'] = user
        return attrs


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'phone', 'role', 'profile_image',
                  'is_verified', 'status', 'created_at']
        read_only_fields = ['id', 'created_at', 'is_verified']

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        # Add full_name alias for name
        rep['full_name'] = instance.name
        
        # Add profile_photo alias for profile_image
        if instance.profile_image:
            img_url = instance.profile_image.name
            if img_url.startswith('http') or img_url.startswith('blob:') or img_url.startswith('data:'):
                rep['profile_photo'] = img_url
            elif instance.profile_image.url.startswith('http'):
                rep['profile_photo'] = instance.profile_image.url
            else:
                request = self.context.get('request')
                if request:
                    rep['profile_photo'] = request.build_absolute_uri(instance.profile_image.url)
                else:
                    rep['profile_photo'] = f"http://127.0.0.1:8000{instance.profile_image.url}"
        else:
            rep['profile_photo'] = None
            
        # Add bio and profile fields based on role
        if instance.role == 'worker':
            from workers.models import WorkerProfile
            profile, _ = WorkerProfile.objects.get_or_create(user=instance)
            rep['bio'] = profile.bio
            rep['category'] = profile.skills_summary or 'Electrician'
            rep['rating'] = float(profile.rating)
            rep['response_rate'] = int(getattr(profile, 'response_rate', 95))
            rep['withdrawn_amount'] = float(getattr(profile, 'withdrawn_amount', 0.0))
            rep['wallet_balance'] = float(getattr(profile, 'wallet_balance', 0.0))
            rep['worker_profile'] = {
                'skills': profile.skills_summary,
                'experience': f"{profile.experience_years} Years" if profile.experience_years else "",
                'location': profile.location,
                'rating': float(profile.rating),
                'response_rate': int(getattr(profile, 'response_rate', 95)),
            }
        elif instance.role == 'customer':
            from contractors.models import CustomerProfile
            profile, _ = CustomerProfile.objects.get_or_create(user=instance)
            rep['bio'] = profile.company_description
            rep['company_name'] = profile.company_name
            rep['wallet_balance'] = float(getattr(profile, 'wallet_balance', 1250.0))
            rep['employer_profile'] = {
                'company_address': profile.office_address,
                'business_type': profile.company_description,
            }
        return rep


class UserUpdateSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(required=False, write_only=True)
    bio = serializers.CharField(required=False, write_only=True, allow_blank=True, allow_null=True)
    skills = serializers.CharField(required=False, write_only=True, allow_blank=True)
    experience = serializers.CharField(required=False, write_only=True, allow_blank=True)
    location = serializers.CharField(required=False, write_only=True, allow_blank=True)
    company_name = serializers.CharField(required=False, write_only=True, allow_blank=True)
    company_address = serializers.CharField(required=False, write_only=True, allow_blank=True)
    business_type = serializers.CharField(required=False, write_only=True, allow_blank=True)
    profile_image = serializers.ImageField(required=False, allow_null=True)
    profile_photo = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    withdrawn_amount = serializers.DecimalField(required=False, write_only=True, max_digits=10, decimal_places=2)
    wallet_balance = serializers.DecimalField(required=False, write_only=True, max_digits=10, decimal_places=2)

    class Meta:
        model = User
        fields = ['name', 'phone', 'profile_image', 'profile_photo', 'full_name', 'bio', 'skills', 
                  'experience', 'location', 'company_name', 'company_address', 'business_type', 'withdrawn_amount', 'wallet_balance']

    def update(self, instance, validated_data):
        profile_image = validated_data.pop('profile_image', None)
        profile_photo = validated_data.pop('profile_photo', None)
        
        if profile_image:
            instance.profile_image = profile_image
        elif profile_photo:
            instance.profile_image = profile_photo

        full_name = validated_data.pop('full_name', None)
        if full_name:
            instance.name = full_name
            
        bio = validated_data.pop('bio', None)
        skills = validated_data.pop('skills', None)
        experience = validated_data.pop('experience', None)
        location = validated_data.pop('location', None)
        company_name = validated_data.pop('company_name', None)
        company_address = validated_data.pop('company_address', None)
        business_type = validated_data.pop('business_type', None)
        withdrawn_amount = validated_data.pop('withdrawn_amount', None)
        wallet_balance = validated_data.pop('wallet_balance', None)

        # Save standard user fields
        instance = super().update(instance, validated_data)

        # Save profile fields based on role
        if instance.role == 'worker':
            from workers.models import WorkerProfile
            profile, _ = WorkerProfile.objects.get_or_create(user=instance)
            if bio is not None:
                profile.bio = bio
            if skills is not None:
                profile.skills_summary = skills
            if experience is not None:
                import re
                digits = re.findall(r'\d+', experience)
                if digits:
                    profile.experience_years = int(digits[0])
            if location is not None:
                profile.location = location
            if withdrawn_amount is not None:
                profile.withdrawn_amount = withdrawn_amount
            if wallet_balance is not None:
                profile.wallet_balance = wallet_balance
            profile.save()
        elif instance.role == 'customer':
            from contractors.models import CustomerProfile
            profile, _ = CustomerProfile.objects.get_or_create(user=instance)
            if bio is not None:
                profile.company_description = bio
            if company_name is not None:
                profile.company_name = company_name
            if company_address is not None:
                profile.office_address = company_address
            if business_type is not None:
                profile.company_description = business_type
            if wallet_balance is not None:
                profile.wallet_balance = wallet_balance
            profile.save()

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('Old password is incorrect.')
        return value

    def save(self, **kwargs):
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.save()
        return user
