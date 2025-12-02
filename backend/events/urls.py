from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EventViewSet, CounselorSessionViewSet

router = DefaultRouter()
router.register(r'events', EventViewSet, basename='event')
router.register(r'counseling', CounselorSessionViewSet, basename='counseling')

urlpatterns = [
    path('', include(router.urls)),
]

