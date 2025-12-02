from django.db import models
from accounts.models import User


class Community(models.Model):
    VISIBILITY_CHOICES = [
        ('public', 'Public'),
        ('private', 'Private'),
    ]
    
    name = models.CharField(max_length=255)
    description = models.TextField()
    icon = models.ImageField(upload_to='communities/', null=True, blank=True)
    visibility = models.CharField(max_length=10, choices=VISIBILITY_CHOICES, default='public')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_communities')
    members = models.ManyToManyField(User, related_name='communities', through='CommunityMember')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name


class CommunityMember(models.Model):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('moderator', 'Moderator'),
        ('member', 'Member'),
    ]
    
    community = models.ForeignKey(Community, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='member')
    joined_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['community', 'user']
    
    def __str__(self):
        return f"{self.user.email} - {self.community.name}"


class Channel(models.Model):
    CHANNEL_TYPES = [
        ('text', 'Text'),
        ('voice', 'Voice'),
    ]
    
    community = models.ForeignKey(Community, on_delete=models.CASCADE, related_name='channels')
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    channel_type = models.CharField(max_length=10, choices=CHANNEL_TYPES, default='text')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['community', 'name']
    
    def __str__(self):
        return f"{self.community.name} - {self.name}"

