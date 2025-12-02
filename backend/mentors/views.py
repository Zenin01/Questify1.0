from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import MentorProfile, Session, Review
from .serializers import (
    MentorProfileSerializer, SessionSerializer, 
    SessionCreateSerializer, ReviewSerializer
)


class MentorProfileViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = MentorProfile.objects.filter(is_available=True)
    serializer_class = MentorProfileSerializer
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        expertise = request.query_params.get('expertise', None)
        queryset = self.queryset
        if expertise:
            queryset = queryset.filter(expertise__icontains=expertise)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class SessionViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_mentor:
            return Session.objects.filter(mentor__user=user)
        return Session.objects.filter(student=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return SessionCreateSerializer
        return SessionSerializer
    
    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        session = self.get_object()
        if session.mentor.user != request.user:
            return Response({'error': 'Not authorized'}, status=status.HTTP_403_FORBIDDEN)
        session.status = 'confirmed'
        session.save()
        return Response(SessionSerializer(session).data)
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        session = self.get_object()
        if session.mentor.user != request.user:
            return Response({'error': 'Not authorized'}, status=status.HTTP_403_FORBIDDEN)
        session.status = 'completed'
        session.save()
        return Response(SessionSerializer(session).data)


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Review.objects.filter(student=self.request.user)

