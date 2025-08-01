from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.schemas.response import (
    DBErrorModel,
    NotFoundErrorModel,
    ResponseModel,
    UnauthorizedErrorModel,
)
from app.schemas.error import DBError, NotFoundError, UnauthorizedError
from app.db import SessionDep
from app.crud.profile import ProfileManager
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

open_profile_router = APIRouter(prefix="/open/profiles", tags=["开放接口 用户信息接口"])


# 对外开放接口
@open_profile_router.get("/user_info/{user_id}")
async def get_one_user_info(
    request: Request, user_id: str, session: SessionDep, apikey: str
):

    try:
        if apikey != settings.SERVER_APIKEY:
            raise UnauthorizedError("Invalid apikey")

        res = ProfileManager.get_one_user_info(session=session, user_id=user_id)

        return ResponseModel.success(data=res, msg="用户信息获取成功")
    except UnauthorizedError as e:
        logger.error("Get profile error: %s", e)
        return UnauthorizedErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error("Get profile error: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error("Get profile error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error("Get profile error: %s", e)
        return ResponseModel.error(msg="服务器内部错误", code=500)


@open_profile_router.get("/personalized_info/{user_id}")
async def get_one_personalized_info(
    request: Request, user_id: str, session: SessionDep, apikey: str
):

    try:
        if apikey != settings.SERVER_APIKEY:
            raise UnauthorizedError("Invalid apikey")

        user_personalized_info = ProfileManager.get_one_personalized_info(
            session=session, user_id=user_id
        )
        # UUID转化成str
        res = {
            "user_id": user_id,
            "personalized_info": user_personalized_info,
        }

        return ResponseModel.success(data=res, msg="个性化信息获取成功")

    except UnauthorizedError as e:
        logger.error("Get profile error: %s", e)
        return UnauthorizedErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error("Get profile error: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error("Get profile error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error("Get profile error: %s", e)
        return ResponseModel.error(msg="服务器内部错误", code=500)


@open_profile_router.post("/update/personalized_info/{user_id}")
async def upadate_one_personalized_info(
    request: Request,
    user_id: str,
    apikey: str,
    session: SessionDep,
    update_personalized_info: str,
):

    try:
        if apikey != settings.SERVER_APIKEY:
            raise UnauthorizedError("Invalid apikey")

        ProfileManager.update_user_personalized_info(
            session=session, user_id=user_id, personalized_info=update_personalized_info
        )

        res = {
            "user_id": user_id,
            "update_personalized_info": update_personalized_info,
        }

        return ResponseModel.success(data=res, msg="用户信息更新成功")
    except DBError as e:
        logger.error("Get profile error: %s", e)
        return DBErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error("Get profile error: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except UnauthorizedError as e:
        return UnauthorizedErrorModel(msg=str(e))
    except Exception as e:
        logger.error("Get profile error: %s", e)
        raise ResponseModel.error(msg="服务器内部错误", code=500)
