from django.contrib import admin
from .models import MentorProfile, Session, Review


@admin.register(MentorProfile)
class MentorProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'rating', 'total_sessions', 'is_available']
    list_filter = ['is_available', 'rating']


@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ['mentor', 'student', 'scheduled_at', 'status']
    list_filter = ['status', 'scheduled_at']


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['student', 'rating', 'session', 'created_at']
    list_filter = ['rating', 'created_at']

