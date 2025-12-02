from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    path('me/', views.me, name='me'),
    path('update-profile/', views.update_profile, name='update-profile'),
    path('toggle-anonymous/', views.toggle_anonymous_mode, name='toggle-anonymous'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]

