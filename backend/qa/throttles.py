from rest_framework.throttling import ScopedRateThrottle


class QuestionRateThrottle(ScopedRateThrottle):
    scope = 'qa_questions'


class AnswerRateThrottle(ScopedRateThrottle):
    scope = 'qa_answers'
