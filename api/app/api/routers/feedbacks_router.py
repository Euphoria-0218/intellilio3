from fastapi import APIRouter, Request
from app.schemas.error import DBError
from app.core.auth.token import UserPayloadDep
from app.db import SessionDep
from app.crud.feedback import FeedbackManager
from app.db import SessionDep
from app.schemas.feedback import FeedbackBase
from app.schemas.response import DBErrorModel, ResponseModel
import logging

logger = logging.getLogger(__name__)

feedbacks_router = APIRouter(prefix="/feedbacks", tags=["反馈表 操作接口"])


@feedbacks_router.post("/add")
async def add_feedback(
    request: Request,
    feedback: FeedbackBase,
    session: SessionDep,
    payload: UserPayloadDep,
):
    try:
        res = FeedbackManager.create_feedback(
            session=session,
            user_id=payload["id"],
            feedback_type=feedback.feedback_type,
            content=feedback.content,
            email=feedback.email,
        )
        return ResponseModel.success(msg="反馈提交成功").model_dump()
    except DBError as e:
        logger.error(f"Error creating feedback: {e}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()
