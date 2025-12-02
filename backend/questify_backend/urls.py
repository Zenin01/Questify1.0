"""
URL configuration for questify_backend project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

@require_http_methods(["GET"])
def api_root(request):
    """API root endpoint returning available endpoints."""
    return JsonResponse({
        "message": "Questify API",
        "version": "1.0.0",
        "endpoints": {
            "admin": "/admin/",
            "auth": "/api/auth/",
            "mentors": "/api/mentors/",
            "communities": "/api/communities/",
        "chat": "/api/chat/",
        "qa": "/api/qa/",
        "notifications": "/api/notifications/",
        "safevoice": "/api/safevoice/",
        "profiles": "/api/profiles/",
            "events": "/api/events/",
            "fun": "/api/fun/",
        }
    })

urlpatterns = [
    path('', api_root, name='api_root'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/mentors/', include('mentors.urls')),
    path('api/communities/', include('communities.urls')),
    path('api/chat/', include('chat.urls')),
    path('api/qa/', include('qa.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/safevoice/', include('safevoice.urls')),
    path('api/profiles/', include('profiles.urls')),
    path('api/events/', include('events.urls')),
    path('api/fun/', include('fun.urls')),
    path('accounts/', include('allauth.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

