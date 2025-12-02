from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAdminUser
from .models import AnonymousPost, AnonymousResponse
from .serializers import AnonymousPostSerializer, AnonymousResponseSerializer


class AnonymousPostViewSet(viewsets.ModelViewSet):
    serializer_class = AnonymousPostSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ['category', 'status']
    search_fields = ['title', 'content']
    
    def get_queryset(self):
        if self.request.user.is_staff:
            return AnonymousPost.objects.all()
        return AnonymousPost.objects.filter(status='approved')
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
    
    @action(detail=True, methods=['post'])
    def upvote(self, request, pk=None):
        post = self.get_object()
        if post.upvotes.filter(id=request.user.id).exists():
            post.upvotes.remove(request.user)
            return Response({'message': 'Upvote removed'})
        post.upvotes.add(request.user)
        return Response({'message': 'Upvoted'})
    
    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def moderate(self, request, pk=None):
        post = self.get_object()
        action_type = request.data.get('action')  # 'approve' or 'reject'
        notes = request.data.get('notes', '')
        
        if action_type == 'approve':
            post.status = 'approved'
        elif action_type == 'reject':
            post.status = 'rejected'
        
        post.moderator_notes = notes
        post.save()
        return Response(AnonymousPostSerializer(post).data)


class AnonymousResponseViewSet(viewsets.ModelViewSet):
    serializer_class = AnonymousResponseSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        post_id = self.request.query_params.get('post')
        if post_id:
            return AnonymousResponse.objects.filter(post_id=post_id)
        return AnonymousResponse.objects.all()
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

