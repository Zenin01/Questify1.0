from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from .models import Meme, GameScore, MusicRoom
from .serializers import MemeSerializer, GameScoreSerializer, MusicRoomSerializer


class MemeViewSet(viewsets.ModelViewSet):
    serializer_class = MemeSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        return Meme.objects.all()
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
    
    @action(detail=True, methods=['post'])
    def upvote(self, request, pk=None):
        meme = self.get_object()
        if meme.upvotes.filter(id=request.user.id).exists():
            meme.upvotes.remove(request.user)
            return Response({'message': 'Upvote removed'})
        meme.upvotes.add(request.user)
        return Response({'message': 'Upvoted'})


class GameScoreViewSet(viewsets.ModelViewSet):
    serializer_class = GameScoreSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ['game_type']
    ordering_fields = ['score', 'created_at']
    
    def get_queryset(self):
        return GameScore.objects.all()
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def leaderboard(self, request):
        game_type = request.query_params.get('game_type', 'quiz')
        top_scores = GameScore.objects.filter(game_type=game_type)[:10]
        serializer = self.get_serializer(top_scores, many=True)
        return Response(serializer.data)


class MusicRoomViewSet(viewsets.ModelViewSet):
    serializer_class = MusicRoomSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        return MusicRoom.objects.all()
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        room = self.get_object()
        room.current_listeners.add(request.user)
        return Response({'message': 'Joined music room'})
    
    @action(detail=True, methods=['post'])
    def leave(self, request, pk=None):
        room = self.get_object()
        room.current_listeners.remove(request.user)
        return Response({'message': 'Left music room'})

