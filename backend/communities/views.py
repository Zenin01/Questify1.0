from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db import models
from .models import Community, CommunityMember, Channel
from .serializers import (
    CommunitySerializer, CommunityCreateSerializer,
    CommunityMemberSerializer, ChannelSerializer
)


class CommunityViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if self.action == 'list':
            # Show public communities and user's communities
            return Community.objects.filter(
                models.Q(visibility='public') | models.Q(members=user)
            ).distinct()
        return Community.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CommunityCreateSerializer
        return CommunitySerializer
    
    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        community = self.get_object()
        if community.visibility == 'private':
            return Response(
                {'error': 'Private community. Request access from admin.'},
                status=status.HTTP_403_FORBIDDEN
            )
        member, created = CommunityMember.objects.get_or_create(
            community=community,
            user=request.user
        )
        if created:
            return Response({'message': 'Joined community successfully'})
        return Response({'message': 'Already a member'})
    
    @action(detail=True, methods=['post'])
    def leave(self, request, pk=None):
        community = self.get_object()
        CommunityMember.objects.filter(community=community, user=request.user).delete()
        return Response({'message': 'Left community successfully'})
    
    @action(detail=True, methods=['get'])
    def members(self, request, pk=None):
        community = self.get_object()
        members = CommunityMember.objects.filter(community=community)
        serializer = CommunityMemberSerializer(members, many=True)
        return Response(serializer.data)


class ChannelViewSet(viewsets.ModelViewSet):
    serializer_class = ChannelSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        community_id = self.request.query_params.get('community')
        if community_id:
            return Channel.objects.filter(community_id=community_id)
        return Channel.objects.none()
    
    def perform_create(self, serializer):
        community_id = self.request.data.get('community')
        community = Community.objects.get(id=community_id)
        # Check if user is admin or moderator
        member = CommunityMember.objects.filter(
            community=community,
            user=self.request.user,
            role__in=['admin', 'moderator']
        ).first()
        if not member:
            raise PermissionError("Only admins and moderators can create channels")
        serializer.save(community=community)

