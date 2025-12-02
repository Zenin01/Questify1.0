from django.contrib import admin
from .models import ChatRoom, Message, TypingIndicator


@admin.register(ChatRoom)
class ChatRoomAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'room_type', 'created_at']
    list_filter = ['room_type', 'created_at']


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ['sender', 'room', 'content', 'is_read', 'created_at']
    list_filter = ['is_read', 'created_at']

