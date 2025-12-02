from rest_framework import serializers
from .models import Meme, GameScore, MusicRoom
from accounts.serializers import UserSerializer


class MemeSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    upvotes_count = serializers.SerializerMethodField()
    is_upvoted = serializers.SerializerMethodField()
    
    class Meta:
        model = Meme
        fields = ['id', 'author', 'image', 'caption', 'upvotes_count', 
                  'is_upvoted', 'created_at']
    
    def get_upvotes_count(self, obj):
        return obj.upvotes.count()
    
    def get_is_upvoted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.upvotes.filter(id=request.user.id).exists()
        return False


class GameScoreSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = GameScore
        fields = ['id', 'user', 'game_type', 'score', 'level', 'created_at']


class MusicRoomSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    listeners_count = serializers.SerializerMethodField()
    
    class Meta:
        model = MusicRoom
        fields = ['id', 'name', 'description', 'genre', 'playlist_url',
                  'listeners_count', 'created_by', 'created_at']
    
    def get_listeners_count(self, obj):
        return obj.current_listeners.count()

