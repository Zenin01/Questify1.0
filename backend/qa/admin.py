from django.contrib import admin
from .models import Question, Answer, Comment


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'is_faculty_answered', 'created_at']
    list_filter = ['is_faculty_answered', 'created_at']
    search_fields = ['title', 'content']


@admin.register(Answer)
class AnswerAdmin(admin.ModelAdmin):
    list_display = ['question', 'author', 'is_accepted', 'created_at']
    list_filter = ['is_accepted', 'created_at']


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['answer', 'author', 'created_at']

