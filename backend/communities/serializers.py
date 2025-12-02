from rest_framework import serializers
from .models import Community, CommunityMember, Channel
from accounts.serializers import UserSerializer


class ChannelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Channel
        fields = ['id', 'name', 'description', 'channel_type', 'created_at']


class CommunityMemberSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = CommunityMember
        fields = ['id', 'user', 'role', 'joined_at']


class CommunitySerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    members_count = serializers.SerializerMethodField()
    channels = ChannelSerializer(many=True, read_only=True)
    is_member = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()
    
    class Meta:
        model = Community
        fields = ['id', 'name', 'description', 'icon', 'visibility', 'created_by', 
                  'members_count', 'channels', 'created_at', 'is_member', 'role']
    
    def get_members_count(self, obj):
        return obj.members.count()

    def get_is_member(self, obj):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if not user or not user.is_authenticated:
            return False
        return obj.members.filter(id=user.id).exists()

    def get_role(self, obj):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if not user or not user.is_authenticated:
            return None
        member = CommunityMember.objects.filter(community=obj, user=user).first()
        return member.role if member else None


class CommunityCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Community
        fields = ['name', 'description', 'icon', 'visibility']
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        community = super().create(validated_data)
        # Add creator as admin
        CommunityMember.objects.create(
            community=community,
            user=self.context['request'].user,
            role='admin'
        )
        return community

