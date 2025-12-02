from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MemeViewSet, GameScoreViewSet, MusicRoomViewSet

router = DefaultRouter()
router.register(r'memes', MemeViewSet, basename='meme')
router.register(r'scores', GameScoreViewSet, basename='game-score')
router.register(r'music', MusicRoomViewSet, basename='music-room')

urlpatterns = [
    path('', include(router.urls)),
]

