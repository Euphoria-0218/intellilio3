from fastapi import APIRouter, Request
from fastapi.middleware.cors import CORSMiddleware
from app.core.auth.token import UserPayloadDep
from app.crud.heygen import HeygenManager
from app.schemas.heygen import (
    GenerateVideoRequest,
    GenerateVideoResponse,
    VideoStatusResponse,
)
from app.schemas.response import ResponseModel, ServiceUnavailableErrorModel
from app.schemas.error import ServiceUnavailableError
import logging

logger = logging.getLogger(__name__)

heygen_router = APIRouter(tags=["数字人接口"])

# CORS (allow all for dev, restrict in prod)
heygen_router.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TODO: change to your frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@heygen_router.get("/heygen/avatars")
async def list_avatars(request: Request, payload: UserPayloadDep):
    try:
        avatars = HeygenManager.get_avatars()
        return {"avatars": avatars}
    except ServiceUnavailableError as e:
        return ServiceUnavailableErrorModel(msg=str(e))
    except Exception as e:
        logger.error("Error fetching avatars: %s", e)
        return ResponseModel.error(msg=str(e), code=500)


@heygen_router.get("/heygen/voices")
async def list_voices(request: Request, payload: UserPayloadDep):
    try:
        voices = HeygenManager.get_voices()
        return {"voices": voices}
    except ServiceUnavailableError as e:
        return ServiceUnavailableErrorModel(msg=str(e))
    except Exception as e:
        logger.error("Error fetching voices: %s", e)
        return ResponseModel.error(msg=str(e), code=500)


@heygen_router.post("/heygen/generate-video", response_model=GenerateVideoResponse)
async def generate_video(
    req: GenerateVideoRequest, request: Request, payload: UserPayloadDep
):
    try:
        # Forward video_inputs and dimension to heygen_api
        # video_inputs: list of dicts
        video_inputs = [vi.dict(exclude_none=True) for vi in req.video_inputs]
        dimension = req.dimension.dict() if req.dimension else None
        video_id = HeygenManager.generate_video(video_inputs, dimension)
        return {"video_id": video_id}
    except ServiceUnavailableError as e:
        return ServiceUnavailableErrorModel(msg=str(e))
    except Exception as e:
        logger.error("Error generating video: %s", e)
        return ResponseModel.error(msg=str(e), code=500)


@heygen_router.get("/heygen/video-status", response_model=VideoStatusResponse)
async def video_status(video_id: str, request: Request, payload: UserPayloadDep):
    try:
        status_info = HeygenManager.get_video_status(video_id)
        return status_info
    except ServiceUnavailableError as e:
        return ServiceUnavailableErrorModel(msg=str(e))
    except Exception as e:
        logger.error("Error fetching video status: %s", e)
        return ResponseModel.error(msg=str(e), code=500)
