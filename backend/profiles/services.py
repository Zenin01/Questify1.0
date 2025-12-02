from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

from django.db import transaction
from django.contrib.auth import get_user_model

from .models import UserProgress, Badge, UserBadge

User = get_user_model()


@dataclass
class ProgressUpdateResult:
  progress: UserProgress
  badges_awarded: list[UserBadge]


@transaction.atomic
def get_or_create_progress(user: User) -> UserProgress:
  progress, _ = UserProgress.objects.select_for_update().get_or_create(user=user)
  return progress


def _maybe_award_badge(user: User, criteria_key: str, threshold: int) -> Iterable[UserBadge]:
  """Award a badge if one exists with given criteria and user meets threshold.

  Badges are optional; if none exist, this is a no-op.
  """
  awarded: list[UserBadge] = []
  badges = Badge.objects.filter(criteria__key=criteria_key, criteria__threshold=threshold)
  for badge in badges:
    user_badge, created = UserBadge.objects.get_or_create(user=user, badge=badge)
    if created:
      awarded.append(user_badge)
  return awarded


def add_question_asked(user: User, points: int = 10) -> ProgressUpdateResult:
  progress = get_or_create_progress(user)
  progress.questions_asked += 1
  progress.points += points
  # Simple level formula: 100 points per level
  progress.level = max(1, 1 + progress.points // 100)
  progress.save(update_fields=["questions_asked", "points", "level", "updated_at"])

  badges_awarded: list[UserBadge] = []
  if progress.questions_asked in (1, 10, 50):
    badges_awarded.extend(_maybe_award_badge(user, "questions_asked", progress.questions_asked))

  return ProgressUpdateResult(progress=progress, badges_awarded=badges_awarded)


def add_answer_given(user: User, points: int = 15) -> ProgressUpdateResult:
  progress = get_or_create_progress(user)
  progress.answers_given += 1
  progress.points += points
  progress.level = max(1, 1 + progress.points // 100)
  progress.save(update_fields=["answers_given", "points", "level", "updated_at"])

  badges_awarded: list[UserBadge] = []
  if progress.answers_given in (1, 10, 50):
    badges_awarded.extend(_maybe_award_badge(user, "answers_given", progress.answers_given))

  return ProgressUpdateResult(progress=progress, badges_awarded=badges_awarded)


def add_answer_accepted(user: User, points: int = 25) -> ProgressUpdateResult:
  progress = get_or_create_progress(user)
  progress.points += points
  progress.level = max(1, 1 + progress.points // 100)
  # Track achievement textually
  achievements = list(progress.achievements or [])
  achievements.append({"type": "answer_accepted", "points": points})
  progress.achievements = achievements
  progress.save(update_fields=["points", "level", "achievements", "updated_at"])

  badges_awarded: list[UserBadge] = []
  # Optional: award badge for first accepted answer
  if not UserBadge.objects.filter(user=user, badge__criteria__key="answer_accepted").exists():
    badges_awarded.extend(_maybe_award_badge(user, "answer_accepted", 1))

  return ProgressUpdateResult(progress=progress, badges_awarded=badges_awarded)
