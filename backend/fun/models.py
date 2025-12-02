from django.db import models
from accounts.models import User


class Meme(models.Model):
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='memes')
    image = models.ImageField(upload_to='memes/')
    caption = models.CharField(max_length=255, blank=True)
    upvotes = models.ManyToManyField(User, related_name='upvoted_memes', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Meme by {self.author.email}"


class GameScore(models.Model):
    GAME_TYPES = [
        ('quiz', 'Quiz'),
        ('puzzle', 'Puzzle'),
        ('trivia', 'Trivia'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='game_scores')
    game_type = models.CharField(max_length=20, choices=GAME_TYPES)
    score = models.IntegerField()
    level = models.IntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-score', '-created_at']
    
    def __str__(self):
        return f"{self.user.email} - {self.game_type} - {self.score}"


class MusicRoom(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    genre = models.CharField(max_length=50, blank=True)
    playlist_url = models.URLField(blank=True)
    current_listeners = models.ManyToManyField(User, related_name='music_rooms', blank=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_music_rooms')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name

