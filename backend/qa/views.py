from datetime import datetime

from django.db.models import Count, Q
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import IsAuthenticatedOrReadOnly, AllowAny
from rest_framework.response import Response
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from notifications.models import Notification
from profiles.services import add_question_asked, add_answer_given, add_answer_accepted
from .models import Question, Answer, Comment
from .serializers import QuestionSerializer, AnswerSerializer, CommentSerializer
from .throttles import QuestionRateThrottle, AnswerRateThrottle


def notify_qa_event(group_name: str, payload: dict) -> None:
    """Helper to safely send events to a QA WebSocket group.

    If the channel layer is not configured (e.g. in some environments), this is
    a no-op so that API behavior is not affected.
    """
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    async_to_sync(channel_layer.group_send)(
        group_name,
        {
            "type": "qa_event",
            "payload": payload,
        },
    )


class QuestionViewSet(viewsets.ModelViewSet):
    serializer_class = QuestionSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ['is_faculty_answered', 'is_pinned', 'is_featured']
    search_fields = ['title', 'content']
    ordering_fields = ['created_at']

    def get_queryset(self):
        """Return questions with optional query-param based filtering.

        Supported params (all optional and backward-compatible):
        - unanswered=true: only questions with zero answers.
        - faculty_answered=true: alias for is_faculty_answered=true.
        - tag=<tag> (repeated): questions whose tags JSON contains ANY of the tags.
        - created_after=<iso8601>: questions created on/after this timestamp.
        """
        qs = Question.objects.all()
        params = self.request.query_params

        # Unanswered filter
        unanswered = params.get('unanswered')
        if unanswered is not None and unanswered.lower() in ['1', 'true', 'yes']:
            qs = qs.annotate(answers_count=Count('answers')).filter(answers_count=0)

        # Faculty-answered alias. Keep filterset_fields for direct is_faculty_answered use.
        faculty_answered = params.get('faculty_answered')
        if faculty_answered is not None and faculty_answered.lower() in ['1', 'true', 'yes']:
            qs = qs.filter(is_faculty_answered=True)

        # Pinned / featured filters
        pinned = params.get('pinned')
        if pinned is not None and pinned.lower() in ['1', 'true', 'yes']:
            qs = qs.filter(is_pinned=True)

        featured = params.get('featured')
        if featured is not None and featured.lower() in ['1', 'true', 'yes']:
            qs = qs.filter(is_featured=True)

        # Tag filters (OR semantics across tags)
        tags = params.getlist('tag') or []
        if tags:
            tag_q = Q()
            for tag in tags:
                # tags is a JSONField(list); contains=[tag] checks membership
                tag_q |= Q(tags__contains=[tag])
            qs = qs.filter(tag_q)

        # Created-after filter
        created_after = params.get('created_after')
        if created_after:
            try:
                # Support plain ISO8601 without timezone; assume UTC if naive
                dt = datetime.fromisoformat(created_after)
                qs = qs.filter(created_at__gte=dt)
            except (ValueError, TypeError):
                # Ignore invalid date to stay backward compatible
                pass

        return qs

    def perform_create(self, serializer):
        question = serializer.save(author=self.request.user)

        # Gamification: increment questions_asked and points for author
        if self.request.user.is_authenticated:
            add_question_asked(self.request.user)

        payload = {
            "kind": "question_created",
            "question": QuestionSerializer(
                question, context={"request": self.request}
            ).data,
        }
        notify_qa_event("qa_feed", payload)
    
    @action(detail=True, methods=['post'])
    def upvote(self, request, pk=None):
        question = self.get_object()
        if question.upvotes.filter(id=request.user.id).exists():
            question.upvotes.remove(request.user)
            return Response({'message': 'Upvote removed'})
        question.upvotes.add(request.user)
        return Response({'message': 'Upvoted'})
    
    @action(detail=True, methods=['post'])
    def bookmark(self, request, pk=None):
        question = self.get_object()
        if question.bookmarks.filter(id=request.user.id).exists():
            question.bookmarks.remove(request.user)
            return Response({'message': 'Bookmark removed'})
        question.bookmarks.add(request.user)
        return Response({'message': 'Bookmarked'})


class AnswerViewSet(viewsets.ModelViewSet):
    serializer_class = AnswerSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    throttle_classes = [AnswerRateThrottle]
    
    def get_queryset(self):
        question_id = self.request.query_params.get('question')
        if question_id:
            return Answer.objects.filter(question_id=question_id)
        return Answer.objects.all()
    
    def perform_create(self, serializer):
        answer = serializer.save(author=self.request.user)

        # Gamification: increment answers_given and points for author
        if self.request.user.is_authenticated:
            add_answer_given(self.request.user)

        # Check if author is faculty
        if self.request.user.is_faculty:
            answer.question.is_faculty_answered = True
            answer.question.save()

        # Create notification for question author (if different from answer author)
        question_author = answer.question.author
        if question_author and question_author != self.request.user:
            Notification.objects.create(
                user=question_author,
                type='answer_created',
                data={
                    'question_id': answer.question_id,
                    'question_title': answer.question.title,
                    'answer_id': answer.id,
                },
            )

        # Notify question-specific WebSocket listeners about new answer
        payload = {
            "kind": "answer_created",
            "question_id": answer.question_id,
            "answer": AnswerSerializer(
                answer, context={"request": self.request}
            ).data,
        }
        notify_qa_event(f"qa_question_{answer.question_id}", payload)
    
    @action(detail=True, methods=['post'])
    def upvote(self, request, pk=None):
        answer = self.get_object()
        if answer.upvotes.filter(id=request.user.id).exists():
            answer.upvotes.remove(request.user)
            return Response({'message': 'Upvote removed'})
        answer.upvotes.add(request.user)
        return Response({'message': 'Upvoted'})
    
    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        answer = self.get_object()
        if answer.question.author != request.user:
            return Response({'error': 'Not authorized'}, status=status.HTTP_403_FORBIDDEN)
        # Unaccept previous answers
        Answer.objects.filter(question=answer.question).update(is_accepted=False)
        answer.is_accepted = True
        answer.save()

        # Gamification: reward answer author for accepted answer
        answer_author = answer.author
        if answer_author and answer_author != request.user:
            add_answer_accepted(answer_author)

        # Notify answer author about acceptance
        answer_author = answer.author
        answer_author = answer.author
        if answer_author and answer_author != request.user:
            Notification.objects.create(
                user=answer_author,
                type='answer_accepted',
                data={
                    'question_id': answer.question_id,
                    'question_title': answer.question.title,
                    'answer_id': answer.id,
                },
            )

        return Response({'message': 'Answer accepted'})


class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        answer_id = self.request.query_params.get('answer')
        if answer_id:
            return Comment.objects.filter(answer_id=answer_id)
        return Comment.objects.all()
    
    def perform_create(self, serializer):
        comment = serializer.save(author=self.request.user)
        question_id = comment.answer.question_id
        payload = {
            "kind": "comment_created",
            "question_id": question_id,
            "answer_id": comment.answer_id,
            "comment": CommentSerializer(
                comment, context={"request": self.request}
            ).data,
        }
        notify_qa_event(f"qa_question_{question_id}", payload)


@api_view(['GET'])
@permission_classes([AllowAny])
def recommended_questions(request):
    """Return a simple list of recommended questions.

    If the user is authenticated, recommendations are biased towards
    questions whose tags overlap with tags from the user's own
    questions and answers. Otherwise, fall back to popular questions.
    """
    base_qs = Question.objects.all()

    interest_tags = set()
    user = request.user if request.user.is_authenticated else None

    if user is not None:
        # Tags from questions asked by the user
        user_question_tags = (
            Question.objects
            .filter(author=user)
            .values_list('tags', flat=True)
        )
        for tag_list in user_question_tags:
            if isinstance(tag_list, list):
                interest_tags.update(tag_list)

        # Tags from questions the user has answered
        user_answer_question_tags = (
            Question.objects
            .filter(answers__author=user)
            .values_list('tags', flat=True)
            .distinct()
        )
        for tag_list in user_answer_question_tags:
            if isinstance(tag_list, list):
                interest_tags.update(tag_list)

    qs = base_qs

    if interest_tags:
        tag_q = Q()
        for tag in interest_tags:
            tag_q |= Q(tags__contains=[tag])
        # Avoid recommending user's own questions when possible
        if user is not None:
            qs = qs.exclude(author=user)
        qs = qs.filter(tag_q)

    # Ranking heuristic: faculty-answered first, fewer answers, more upvotes, newer
    qs = (
        qs.annotate(
            answers_count=Count('answers', distinct=True),
            upvotes_count=Count('upvotes', distinct=True),
        )
        .order_by('-is_faculty_answered', 'answers_count', '-upvotes_count', '-created_at')
    )

    qs = qs[:10]
    serializer = QuestionSerializer(qs, many=True, context={'request': request})
    return Response(serializer.data)
