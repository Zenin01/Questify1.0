from django.contrib import admin
from .models import Community, CommunityMember, Channel


@admin.register(Community)
class CommunityAdmin(admin.ModelAdmin):
    list_display = ['name', 'visibility', 'created_by', 'created_at']
    list_filter = ['visibility', 'created_at']


@admin.register(CommunityMember)
class CommunityMemberAdmin(admin.ModelAdmin):
    list_display = ['community', 'user', 'role', 'joined_at']
    list_filter = ['role', 'joined_at']


@admin.register(Channel)
class ChannelAdmin(admin.ModelAdmin):
    list_display = ['name', 'community', 'channel_type', 'created_at']
    list_filter = ['channel_type', 'created_at']

