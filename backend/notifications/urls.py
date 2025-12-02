from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NotificationViewSet, unread_count

router = DefaultRouter()
router.register(r'', NotificationViewSet, basename='notification')

urlpatterns = [
    path('', include(router.urls)),
    path('unread-count/', unread_count, name='notifications-unread-count'),
]
