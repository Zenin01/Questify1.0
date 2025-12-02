from rest_framework import serializers
from .models import Badge, UserBadge, UserProgress
from accounts.serializers import UserSerializer


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ['id', 'name', 'description', 'icon']


class UserBadgeSerializer(serializers.ModelSerializer):
    badge = BadgeSerializer(read_only=True)
    
    class Meta:
        model = UserBadge
        fields = ['id', 'badge', 'earned_at']


class UserProgressSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    badges = serializers.SerializerMethodField()
    
    class Meta:
        model = UserProgress
        fields = ['id', 'user', 'questions_asked', 'answers_given', 'sessions_attended',
                  'communities_joined', 'points', 'level', 'interests', 'achievements', 'badges']
    
    def get_badges(self, obj):
        badges = UserBadge.objects.filter(user=obj.user)
        return UserBadgeSerializer(badges, many=True).data

