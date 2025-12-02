from django.contrib import admin
from .models import AnonymousPost, AnonymousResponse


@admin.register(AnonymousPost)
class AnonymousPostAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'status', 'is_flagged', 'created_at']
    list_filter = ['status', 'category', 'is_flagged', 'created_at']
    search_fields = ['title', 'content']


@admin.register(AnonymousResponse)
class AnonymousResponseAdmin(admin.ModelAdmin):
    list_display = ['post', 'author', 'is_helpful', 'created_at']
    list_filter = ['is_helpful', 'created_at']

