from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CommunityViewSet, ChannelViewSet

router = DefaultRouter()
router.register(r'', CommunityViewSet, basename='community')
router.register(r'channels', ChannelViewSet, basename='channel')

urlpatterns = [
    path('', include(router.urls)),
]

