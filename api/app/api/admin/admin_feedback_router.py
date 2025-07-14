from fastapi import APIRouter, HTTPException, Request, Depends
from app.core.auth.token import verify_access_token
from app.crud.feedback import FeedbackManager
from app.db import SessionDep
from app.schemas.response import (
    DBErrorModel,
    NotFoundErrorModel,
    ResponseModel,
    UnauthorizedErrorModel,
)
from app.schemas.error import DBError, NotFoundError, UnauthorizedError
import logging

logger = logging.getLogger(__name__)

admin_feedbacks_router = APIRouter(
    prefix="/admin/feedback", tags=["管理员 反馈管理接口"]
)


@admin_feedbacks_router.get("/all")
async def get_all_feedbacks(
    request: Request,
    session: SessionDep,
    token: str = Depends(verify_access_token),
):
    try:
        if token["role"] == "admin":
            ans = FeedbackManager.get_all_feedback(session=session)
            logger.info("Fetching all feedbacks")
            return ResponseModel.success(data=ans, msg="成功获取所有反馈").model_dump()
        logger.warning("Unauthorized access attempt")
        raise UnauthorizedError("无权限")
    except UnauthorizedError as e:
        return UnauthorizedErrorModel(msg=str(e))
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error("Error fetching feedbacks: %s", e)
        return ResponseModel.error("服务器内部错误", code=500).model_dump()
