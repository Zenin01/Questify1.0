from django.urls import re_path
from . import consumers


websocket_urlpatterns = [
    re_path(r"ws/qa/feed/$", consumers.QAConsumer.as_asgi()),
    re_path(r"ws/qa/question/(?P<question_id>\d+)/$", consumers.QAConsumer.as_asgi()),
]
