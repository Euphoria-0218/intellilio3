from pydantic import BaseModel
from typing import List


class FeedbackBase(BaseModel):
    email: str = None
    feedback_type: str = ""
    content: str = ""
