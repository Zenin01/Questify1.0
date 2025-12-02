from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 
                  'user_type', 'is_student', 'is_mentor', 'is_faculty',
                  'college_tier', 'college_name', 'degree', 'year_of_graduation',
                  'current_year', 'department', 'specialization',
                  'company_name', 'job_title', 'years_of_experience', 'industry',
                  'linkedin_url', 'github_url', 'portfolio_url',
                  'city', 'state', 'country',
                  'profile_picture', 'bio', 'skills', 'interests',
                  'is_anonymous_mode', 'is_verified', 'is_active_mentor',
                  'created_at']
        read_only_fields = ['id', 'created_at']


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)
    
    class Meta:
        model = User
        fields = [
            'email', 'password', 'password_confirm', 'first_name', 'last_name',
            'user_type', 'college_tier', 'college_name', 'degree', 
            'year_of_graduation', 'current_year', 'department', 'specialization',
            'company_name', 'job_title', 'years_of_experience', 'industry',
            'linkedin_url', 'github_url', 'portfolio_url',
            'city', 'state', 'country', 'bio', 'skills', 'interests'
        ]
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        
        user_type = attrs.get('user_type', 'student')
        
        # Set legacy fields based on user_type
        if user_type == 'student':
            attrs['is_student'] = True
        elif user_type == 'professor':
            attrs['is_faculty'] = True
        elif user_type in ['industry_mentor', 'alumni']:
            attrs['is_mentor'] = True
            attrs['is_active_mentor'] = True
        
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        
        # Handle skills and interests as lists
        if 'skills' in validated_data and isinstance(validated_data['skills'], str):
            validated_data['skills'] = [s.strip() for s in validated_data['skills'].split(',') if s.strip()]
        if 'interests' in validated_data and isinstance(validated_data['interests'], str):
            validated_data['interests'] = [i.strip() for i in validated_data['interests'].split(',') if i.strip()]
        
        user = User.objects.create_user(password=password, **validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class TokenSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    user = UserSerializer()

