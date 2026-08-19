from rest_framework import serializers
from accounts.serializers import UserSerializer
from workers.serializers import CategorySerializer, SkillSerializer
from .models import Job, JobSkill, JobApplication, SavedJob


class JobSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.ReadOnlyField(source='skill.name')
    class Meta:
        model = JobSkill
        fields = ['id', 'skill', 'skill_name']


class JobSerializer(serializers.ModelSerializer):
    contractor_name = serializers.ReadOnlyField(source='contractor.name')
    category_name = serializers.ReadOnlyField(source='category.name')
    skills = JobSkillSerializer(source='job_skills', many=True, read_only=True)
    application_count = serializers.SerializerMethodField()
    accepted_count = serializers.SerializerMethodField()
    user_status = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = '__all__'
        read_only_fields = ['contractor', 'created_at', 'updated_at']

    def get_application_count(self, obj):
        return obj.applications.count()

    def get_accepted_count(self, obj):
        return obj.applications.filter(status='accepted').count()

    def get_user_status(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            app = obj.applications.filter(worker=request.user).first()
            if app:
                return app.status
        return None


class JobCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        exclude = ['contractor', 'created_at', 'updated_at']


class JobApplicationSerializer(serializers.ModelSerializer):
    worker_name = serializers.ReadOnlyField(source='worker.name')
    worker_image = serializers.ImageField(source='worker.profile_image', read_only=True)
    job_title = serializers.ReadOnlyField(source='job.title')
    job_details = JobSerializer(source='job', read_only=True)

    class Meta:
        model = JobApplication
        fields = '__all__'
        read_only_fields = ['worker', 'applied_at']


class SavedJobSerializer(serializers.ModelSerializer):
    job = JobSerializer(read_only=True)
    class Meta:
        model = SavedJob
        fields = '__all__'
        read_only_fields = ['worker', 'saved_at']
