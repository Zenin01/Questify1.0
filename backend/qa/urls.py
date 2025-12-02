from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    QuestionViewSet,
    AnswerViewSet,
    CommentViewSet,
    recommended_questions,
)

router = DefaultRouter()
router.register(r'questions', QuestionViewSet, basename='question')
router.register(r'answers', AnswerViewSet, basename='answer')
router.register(r'comments', CommentViewSet, basename='comment')

urlpatterns = [
    path('recommended/', recommended_questions, name='qa-recommended'),
    path('', include(router.urls)),
]

