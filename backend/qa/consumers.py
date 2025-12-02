import json
from channels.generic.websocket import AsyncWebsocketConsumer


class QAConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for Q&A real-time updates.

    - /ws/qa/feed/ joins the global feed group (new questions, etc.).
    - /ws/qa/question/<id>/ joins a question-specific group (new answers/comments).
    """

    async def connect(self):
        self.question_id = self.scope["url_route"]["kwargs"].get("question_id")
        if self.question_id:
            self.group_name = f"qa_question_{self.question_id}"
        else:
            self.group_name = "qa_feed"

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def qa_event(self, event):
        """Handle events sent via channel_layer.group_send."""
        payload = event.get("payload", {})
        await self.send(text_data=json.dumps(payload))
