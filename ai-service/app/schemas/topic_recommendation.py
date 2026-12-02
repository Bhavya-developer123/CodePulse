
from pydantic import BaseModel
from typing import List


class ProblemRecord(BaseModel):

    title: str
    topic: str
    difficulty: str


class TopicRecommendationRequest(BaseModel):

    user_id: int
    problems: List[ProblemRecord]
