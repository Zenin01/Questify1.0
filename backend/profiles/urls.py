from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    BadgeViewSet,
    my_progress,
    user_profile,
    my_activity,
    user_activity,
)

router = DefaultRouter()
router.register(r'badges', BadgeViewSet, basename='badge')

urlpatterns = [
    path('', include(router.urls)),
    path('my-progress/', my_progress, name='my-progress'),
    path('my-activity/', my_activity, name='my-activity'),
    path('user/<int:user_id>/', user_profile, name='user-profile'),
    path('user/<int:user_id>/activity/', user_activity, name='user-activity'),
]

