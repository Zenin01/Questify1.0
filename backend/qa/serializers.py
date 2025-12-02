from rest_framework import serializers
from .models import Question, Answer, Comment
from accounts.serializers import UserSerializer


class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    
    class Meta:
        model = Comment
        fields = ['id', 'author', 'content', 'created_at']


class AnswerSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    upvotes_count = serializers.SerializerMethodField()
    is_upvoted = serializers.SerializerMethodField()
    
    class Meta:
        model = Answer
        fields = ['id', 'question', 'author', 'content', 'upvotes_count', 
                  'is_upvoted', 'is_accepted', 'comments', 'created_at', 'updated_at']
    
    def get_upvotes_count(self, obj):
        return obj.upvotes.count()
    
    def get_is_upvoted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.upvotes.filter(id=request.user.id).exists()
        return False


class QuestionSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    answers = AnswerSerializer(many=True, read_only=True)
    upvotes_count = serializers.SerializerMethodField()
    bookmarks_count = serializers.SerializerMethodField()
    answers_count = serializers.SerializerMethodField()
    is_upvoted = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    
    class Meta:
        model = Question
        fields = ['id', 'title', 'content', 'author', 'tags', 'upvotes_count', 
                  'bookmarks_count', 'answers_count', 'is_upvoted', 'is_bookmarked',
                  'is_faculty_answered', 'is_pinned', 'is_featured', 'answers', 'created_at', 'updated_at']
    
    def get_upvotes_count(self, obj):
        return obj.upvotes.count()
    
    def get_bookmarks_count(self, obj):
        return obj.bookmarks.count()
    
    def get_answers_count(self, obj):
        return obj.answers.count()
    
    def get_is_upvoted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.upvotes.filter(id=request.user.id).exists()
        return False
    
    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.bookmarks.filter(id=request.user.id).exists()
        return False

