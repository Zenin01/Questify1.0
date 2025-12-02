from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MentorProfileViewSet, SessionViewSet, ReviewViewSet

router = DefaultRouter()
router.register(r'profiles', MentorProfileViewSet, basename='mentor-profile')
router.register(r'sessions', SessionViewSet, basename='session')
router.register(r'reviews', ReviewViewSet, basename='review')

urlpatterns = [
    path('', include(router.urls)),
]

