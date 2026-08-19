from rest_framework import serializers
from .models import WorkerProfile, WorkerSkill, Category, Skill, Document


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class SkillSerializer(serializers.ModelSerializer):
    category_name = serializers.ReadOnlyField(source='category.name')

    class Meta:
        model = Skill
        fields = ['id', 'name', 'category', 'category_name']


class WorkerSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.ReadOnlyField(source='skill.name')

    class Meta:
        model = WorkerSkill
        fields = ['id', 'skill', 'skill_name', 'experience_level']


class WorkerProfileSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.name')
    user_email = serializers.ReadOnlyField(source='user.email')
    user_image = serializers.ImageField(source='user.profile_image', read_only=True)
    skills = WorkerSkillSerializer(source='worker_skills', many=True, read_only=True)

    class Meta:
        model = WorkerProfile
        fields = '__all__'
        read_only_fields = ['user', 'rating', 'total_reviews', 'created_at']


class WorkerProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkerProfile
        exclude = ['user', 'rating', 'total_reviews', 'created_at']


class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = '__all__'
        read_only_fields = ['user', 'verification_status', 'uploaded_at']
