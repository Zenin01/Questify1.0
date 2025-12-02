from rest_framework import serializers
from .models import AnonymousPost, AnonymousResponse


class AnonymousResponseSerializer(serializers.ModelSerializer):
    author_display = serializers.SerializerMethodField()
    
    class Meta:
        model = AnonymousResponse
        fields = ['id', 'post', 'author_display', 'content', 'is_helpful', 'created_at']
    
    def get_author_display(self, obj):
        if obj.author.is_anonymous_mode:
            return "Anonymous"
        return f"{obj.author.first_name} {obj.author.last_name}"


class AnonymousPostSerializer(serializers.ModelSerializer):
    author_display = serializers.SerializerMethodField()
    responses = AnonymousResponseSerializer(many=True, read_only=True)
    upvotes_count = serializers.SerializerMethodField()
    is_upvoted = serializers.SerializerMethodField()
    
    class Meta:
        model = AnonymousPost
        fields = ['id', 'author_display', 'title', 'content', 'category', 'status',
                  'upvotes_count', 'is_upvoted', 'responses', 'created_at', 'updated_at']
        read_only_fields = ['status', 'author']
    
    def get_author_display(self, obj):
        return "Anonymous"
    
    def get_upvotes_count(self, obj):
        return obj.upvotes.count()
    
    def get_is_upvoted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.upvotes.filter(id=request.user.id).exists()
        return False

