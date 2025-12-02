from django.db import models
from django.conf import settings


class Notification(models.Model):
    """Simple notification model for in-app alerts.

    Types are free-form strings like 'answer_created', 'answer_accepted', etc.
    Additional context is stored in the JSON `data` field.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
    )
    type = models.CharField(max_length=50)
    data = models.JSONField(default=dict, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:  # pragma: no cover - trivial
        return f"Notification({self.type}) for {self.user}"
