from pydantic import BaseModel
from typing import List, Optional, Dict, Any


class Character(BaseModel):
    type: str
    avatar_id: str
    avatar_style: Optional[str] = "normal"


class Voice(BaseModel):
    type: str
    input_text: str
    voice_id: str
    speed: Optional[float] = 1.0
    pitch: Optional[float] = 1.0


class VideoInput(BaseModel):
    character: Character
    voice: Voice
    background: Optional[Dict[str, Any]] = (
        None  # e.g., {"type": "color", "value": "#008000"}
    )


class Dimension(BaseModel):
    width: int
    height: int


class GenerateVideoRequest(BaseModel):
    video_inputs: List[VideoInput]
    dimension: Optional[Dimension] = None


class GenerateVideoResponse(BaseModel):
    video_id: str


class VideoStatusResponse(BaseModel):
    status: str  # e.g. "completed", "pending", "processing", "failed"
    video_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    error: Optional[dict] = None
