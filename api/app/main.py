from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

from . import heygen_api

app = FastAPI()

# CORS (allow all for dev, restrict in prod)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TODO: change to your frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------- SCHEMA ---------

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
    background: Optional[Dict[str, Any]] = None  # e.g., {"type": "color", "value": "#008000"}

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

# --------- ROUTES ---------

@app.get("/heygen/avatars")
def list_avatars():
    try:
        avatars = heygen_api.get_avatars()
        return {"avatars": avatars}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/heygen/voices")
def list_voices():
    try:
        voices = heygen_api.get_voices()
        return {"voices": voices}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/heygen/generate-video", response_model=GenerateVideoResponse)
def generate_video(req: GenerateVideoRequest):
    try:
        # Forward video_inputs and dimension to heygen_api
        # video_inputs: list of dicts
        video_inputs = [vi.dict(exclude_none=True) for vi in req.video_inputs]
        dimension = req.dimension.dict() if req.dimension else None
        video_id = heygen_api.generate_video(video_inputs, dimension)
        return {"video_id": video_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/heygen/video-status", response_model=VideoStatusResponse)
def video_status(video_id: str):
    try:
        status_info = heygen_api.get_video_status(video_id)
        return status_info
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))