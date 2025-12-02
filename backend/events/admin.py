from django.contrib import admin
from .models import Event, CounselorSession


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ['title', 'event_type', 'host', 'scheduled_at', 'is_public']
    list_filter = ['event_type', 'is_public', 'scheduled_at']


@admin.register(CounselorSession)
class CounselorSessionAdmin(admin.ModelAdmin):
    list_display = ['counselor', 'student', 'scheduled_at', 'status']
    list_filter = ['status', 'scheduled_at']

