from django.contrib import admin
from .models import Meme, GameScore, MusicRoom


@admin.register(Meme)
class MemeAdmin(admin.ModelAdmin):
    list_display = ['author', 'caption', 'created_at']
    list_filter = ['created_at']


@admin.register(GameScore)
class GameScoreAdmin(admin.ModelAdmin):
    list_display = ['user', 'game_type', 'score', 'level', 'created_at']
    list_filter = ['game_type', 'created_at']


@admin.register(MusicRoom)
class MusicRoomAdmin(admin.ModelAdmin):
    list_display = ['name', 'genre', 'created_by', 'created_at']

