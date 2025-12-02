from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from .models import Event, CounselorSession
from .serializers import EventSerializer, CounselorSessionSerializer


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ['event_type', 'is_public']
    search_fields = ['title', 'description']
    
    def get_queryset(self):
        return Event.objects.filter(is_public=True)
    
    def perform_create(self, serializer):
        serializer.save(host=self.request.user)
    
    @action(detail=True, methods=['post'])
    def register(self, request, pk=None):
        event = self.get_object()
        if event.max_participants and event.participants.count() >= event.max_participants:
            return Response({'error': 'Event is full'}, status=status.HTTP_400_BAD_REQUEST)
        event.participants.add(request.user)
        return Response({'message': 'Registered successfully'})
    
    @action(detail=True, methods=['post'])
    def unregister(self, request, pk=None):
        event = self.get_object()
        event.participants.remove(request.user)
        return Response({'message': 'Unregistered successfully'})


class CounselorSessionViewSet(viewsets.ModelViewSet):
    serializer_class = CounselorSessionSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_faculty:
            return CounselorSession.objects.filter(counselor=user)
        return CounselorSession.objects.filter(student=user)
    
    def perform_create(self, serializer):
        serializer.save(student=self.request.user)

