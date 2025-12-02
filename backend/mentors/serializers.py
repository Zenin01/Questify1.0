from rest_framework import serializers
from .models import MentorProfile, Session, Review
from accounts.serializers import UserSerializer


class MentorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = MentorProfile
        fields = ['id', 'user', 'expertise', 'bio', 'rating', 'total_sessions', 
                  'total_reviews', 'hourly_rate', 'is_available', 'availability_schedule']


class SessionSerializer(serializers.ModelSerializer):
    mentor = MentorProfileSerializer(read_only=True)
    student = UserSerializer(read_only=True)
    
    class Meta:
        model = Session
        fields = ['id', 'mentor', 'student', 'title', 'description', 'scheduled_at', 
                  'duration_minutes', 'status', 'meeting_link', 'notes', 'created_at']


class SessionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Session
        fields = ['mentor', 'title', 'description', 'scheduled_at', 'duration_minutes']
    
    def create(self, validated_data):
        validated_data['student'] = self.context['request'].user
        return super().create(validated_data)


class ReviewSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    
    class Meta:
        model = Review
        fields = ['id', 'session', 'student', 'rating', 'comment', 'created_at']
    
    def create(self, validated_data):
        validated_data['student'] = self.context['request'].user
        review = super().create(validated_data)
        # Update mentor rating
        session = review.session
        mentor = session.mentor
        mentor.total_reviews += 1
        # Recalculate average rating
        reviews = Review.objects.filter(session__mentor=mentor)
        if reviews.exists():
            mentor.rating = sum(r.rating for r in reviews) / reviews.count()
        mentor.save()
        return review

