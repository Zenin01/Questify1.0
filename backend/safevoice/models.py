from django.db import models
from accounts.models import User


class AnonymousPost(models.Model):
    CATEGORIES = [
        ('financial', 'Financial'),
        ('mental_health', 'Mental Health'),
        ('family', 'Family'),
        ('academic', 'Academic'),
        ('career', 'Career'),
        ('relationships', 'Relationships'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending Moderation'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='anonymous_posts')
    title = models.CharField(max_length=255)
    content = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORIES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    upvotes = models.ManyToManyField(User, related_name='upvoted_anonymous_posts', blank=True)
    is_flagged = models.BooleanField(default=False)
    moderator_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title


class AnonymousResponse(models.Model):
    post = models.ForeignKey(AnonymousPost, on_delete=models.CASCADE, related_name='responses')
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='anonymous_responses')
    content = models.TextField()
    is_helpful = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Response to: {self.post.title}"

