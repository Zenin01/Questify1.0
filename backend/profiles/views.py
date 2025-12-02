from django.shortcuts import get_object_or_404
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Badge, UserBadge, UserProgress
from .serializers import BadgeSerializer, UserBadgeSerializer, UserProgressSerializer
from accounts.models import User
from accounts.serializers import UserSerializer
from qa.models import Question, Answer, Comment
from qa.serializers import QuestionSerializer, AnswerSerializer, CommentSerializer


class BadgeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Badge.objects.all()
    serializer_class = BadgeSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_progress(request):
    progress, created = UserProgress.objects.get_or_create(user=request.user)
    serializer = UserProgressSerializer(progress)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request, user_id):
    user = get_object_or_404(User, id=user_id)
    progress, created = UserProgress.objects.get_or_create(user=user)
    serializer = UserProgressSerializer(progress)
    return Response(serializer.data)


def _build_user_activity_response(request, user: User) -> Response:
    """Helper to build a consolidated activity payload for a user.

    Returns questions, answers, comments, and liked content for the given user.
    """
    questions = Question.objects.filter(author=user)
    answers = Answer.objects.filter(author=user)
    comments = Comment.objects.filter(author=user)

    upvoted_questions = user.upvoted_questions.all()
    upvoted_answers = user.upvoted_answers.all()

    data = {
        "user": UserSerializer(user, context={"request": request}).data,
        "questions": QuestionSerializer(
            questions, many=True, context={"request": request}
        ).data,
        "answers": AnswerSerializer(
            answers, many=True, context={"request": request}
        ).data,
        "comments": CommentSerializer(
            comments, many=True, context={"request": request}
        ).data,
        "upvoted_questions": QuestionSerializer(
            upvoted_questions, many=True, context={"request": request}
        ).data,
        "upvoted_answers": AnswerSerializer(
            upvoted_answers, many=True, context={"request": request}
        ).data,
    }
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_activity(request):
    """Return activity for the current authenticated user."""
    return _build_user_activity_response(request, request.user)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_activity(request, user_id):
    """Return activity for the specified user id."""
    user = get_object_or_404(User, id=user_id)
    return _build_user_activity_response(request, user)

