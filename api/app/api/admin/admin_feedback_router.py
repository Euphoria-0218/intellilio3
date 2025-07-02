from fastapi import APIRouter, HTTPException, Request, Depends
from app.core.auth.token import verify_access_token
from app.crud.feedback import FeedbackManager
from app.db import SessionDep
import logging

logger = logging.getLogger(__name__)

admin_feedbacks_router = APIRouter(prefix='/admin/feedback', tags=["管理员 反馈管理接口"])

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
            return {
                "status": "success",
                "data": ans,
                "msg": "成功获取所有反馈",
                "code": 200,
            }
        raise HTTPException(status_code=403, detail="无权限")
    except Exception as e:
        logger.error("Error fetching feedbacks: %s", e)
        raise HTTPException(status_code=500, detail=str(e))
