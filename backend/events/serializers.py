from rest_framework import serializers
from .models import Event, CounselorSession
from accounts.serializers import UserSerializer


class EventSerializer(serializers.ModelSerializer):
    host = UserSerializer(read_only=True)
    participants_count = serializers.SerializerMethodField()
    is_registered = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = ['id', 'title', 'description', 'event_type', 'host', 'scheduled_at',
                  'duration_minutes', 'max_participants', 'meeting_link', 'is_public',
                  'participants_count', 'is_registered', 'created_at']
    
    def get_participants_count(self, obj):
        return obj.participants.count()
    
    def get_is_registered(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.participants.filter(id=request.user.id).exists()
        return False


class CounselorSessionSerializer(serializers.ModelSerializer):
    counselor = UserSerializer(read_only=True)
    student = UserSerializer(read_only=True)
    
    class Meta:
        model = CounselorSession
        fields = ['id', 'counselor', 'student', 'scheduled_at', 'duration_minutes',
                  'status', 'meeting_link', 'notes', 'created_at', 'updated_at']

