from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AnonymousPostViewSet, AnonymousResponseViewSet

router = DefaultRouter()
router.register(r'posts', AnonymousPostViewSet, basename='anonymous-post')
router.register(r'responses', AnonymousResponseViewSet, basename='anonymous-response')

urlpatterns = [
    path('', include(router.urls)),
]

