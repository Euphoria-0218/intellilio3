from fastapi import APIRouter, Depends, HTTPException, Request
from app.core.auth.token import UserPayloadDep, verify_access_token
from app.crud.user import UserManager
from app.db import SessionDep
from app.schemas.profile import (
    UserInfo,
    UserProfileSchemas,
    UpdateProfile,
    OutUserProfileSchemas,
)
from app.crud.profile import ProfileManager
from app.schemas.error import NotFoundError, DBError
from app.schemas.response import DBErrorModel, NotFoundErrorModel, ResponseModel
import logging

logger = logging.getLogger(__name__)

profile_router = APIRouter(prefix="/profile", tags=["用户档案接口"])


@profile_router.get("/base/info")
async def get_user_base_info(
    request: Request, session: SessionDep, payload: UserPayloadDep
):
    try:
        res = UserManager.get_user_base_info(session=session, user_id=payload["id"])
        return ResponseModel.success(data=res, msg="获取成功")
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500)


@profile_router.post("/base/update/name")
async def update_user_base_name(
    request: Request, name: str, session: SessionDep, payload: UserPayloadDep
):
    try:
        if UserManager.update_user_base_name(
            session=session, user_id=payload["id"], name=name
        ):
            return ResponseModel.success(data={"name": name}, msg="更新成功")
        else:
            return ResponseModel.error(msg="更新失败", code=500)
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        session.rollback()
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500)


@profile_router.get(
    "/user_info",
    summary="获取用户信息",
    description="获取当前用户的详细信息（描述、年级、专业、学院）",
)
async def get_user_info(request: Request, session: SessionDep, payload: UserPayloadDep):
    """获取用户信息"""
    try:
        res = ProfileManager.get_one_user_info(session=session, user_id=payload["id"])
        return ResponseModel.success(data=res, msg="获取用户信息成功")
    except NotFoundError as e:
        return ResponseModel.error(msg=str(e), code=404)
    except DBError as e:
        return ResponseModel.error(msg=str(e), code=500)
    except Exception as e:
        logger.error("Get user info error: %s", e)
        return ResponseModel.error(msg="服务器内部错误", code=500)


@profile_router.post(
    "/user_info/update",
    summary="更新用户信息",
    description="更新当前用户的详细信息（描述、年级、专业、学院）",
)
async def update_user_info(
    request: Request, user_info: UserInfo, session: SessionDep, payload: UserPayloadDep
):
    """更新用户信息"""
    try:
        res = ProfileManager.update_user_info(
            session=session, user_id=payload["id"], user_info=user_info
        )
        if res is not None:
            return ResponseModel.success(data=res.user_info, msg="用户信息更新成功")
        else:
            return ResponseModel.error(msg="用户信息更新失败")
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        session.rollback()
        logger.error("Update user info error: %s", e)
        return ResponseModel.error(msg="服务器内部错误", code=500)
