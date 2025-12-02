from django.db import models
from accounts.models import User


class Event(models.Model):
    EVENT_TYPES = [
        ('webinar', 'Webinar'),
        ('workshop', 'Workshop'),
        ('counseling', 'Counseling Session'),
        ('social', 'Social Event'),
    ]
    
    title = models.CharField(max_length=255)
    description = models.TextField()
    event_type = models.CharField(max_length=20, choices=EVENT_TYPES)
    host = models.ForeignKey(User, on_delete=models.CASCADE, related_name='hosted_events')
    scheduled_at = models.DateTimeField()
    duration_minutes = models.IntegerField(default=60)
    max_participants = models.IntegerField(null=True, blank=True)
    meeting_link = models.URLField(blank=True)
    is_public = models.BooleanField(default=True)
    participants = models.ManyToManyField(User, related_name='events', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.title


class CounselorSession(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    counselor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='counselor_sessions')
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='counseling_sessions')
    scheduled_at = models.DateTimeField()
    duration_minutes = models.IntegerField(default=60)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    meeting_link = models.URLField(blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.counselor.email} - {self.student.email}"

