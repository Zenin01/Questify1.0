from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'first_name', 'last_name', 'is_student', 
                    'is_mentor', 'is_faculty', 'college_tier', 'is_active']
    list_filter = ['is_student', 'is_mentor', 'is_faculty', 'college_tier']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Questify Info', {
            'fields': ('is_student', 'is_mentor', 'is_faculty', 'college_tier', 
                      'college_name', 'profile_picture', 'bio', 'is_anonymous_mode')
        }),
    )

