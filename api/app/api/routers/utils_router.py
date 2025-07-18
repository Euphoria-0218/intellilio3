from fastapi import APIRouter
import json
import logging
from typing import List
from app.schemas.error import ValidationError
from app.core.auth.token import UserPayloadDep, verify_access_token
from app.core.limiter import limiter
from fastapi import APIRouter, Depends, Request, HTTPException
from app.schemas.changelog import Version
from app.core.config import settings
from app.schemas.response import ResponseModel, ValidationErrorModel

logger = logging.getLogger(__name__)

utils_router = APIRouter()


CHANGELOG_FILE_PATH = settings.CHANGELOG_FILE_PATH


def read_changelog() -> List[Version]:
    if not CHANGELOG_FILE_PATH:
        return []

    try:
        with open(CHANGELOG_FILE_PATH, "r", encoding="utf-8") as f:
            changelog_data = json.load(f)

            if not changelog_data:  # Handle empty file/list
                logger.warning(f"Changelog file {CHANGELOG_FILE_PATH} is empty")
                return []

            return [Version(**item) for item in changelog_data]

    except FileNotFoundError:
        logger.warning(f"Changelog file not found at {CHANGELOG_FILE_PATH}")
        return []
    except json.JSONDecodeError as e:
        logger.error(f"Invalid JSON in changelog file: {e}")
        raise ValidationError("Invalid JSON in changelog file")
    except TypeError as e:
        logger.error(f"Version data format error: {e}")
        raise ValidationError("Version data format error")


@utils_router.get("/health-check/")
async def health_check() -> bool:
    return True


@utils_router.get("/changelog")
@limiter.limit("30/minute")
async def get_changelog(request: Request, payload: UserPayloadDep):
    """获取所有更新日志"""
    try:
        data = read_changelog()

        return ResponseModel.success(data=data, msg="获取更新日志成功")
    except ValidationError as ve:
        logger.error(f"Validation error: {ve}")
        return ValidationErrorModel(msg=str(ve))
    except Exception as e:
        logger.error(f"获取更新日志失败: {e}")
        return ResponseModel.error(msg="获取更新日志失败", code=500)


@utils_router.get("/system/info")
@limiter.limit("30/minute")
async def get_system_info(request: Request):
    """获取系统配置信息"""
    try:
        system_info = {
            "ENABLE_USER_LOGIN_WITH_EMAIL": settings.ENABLE_USER_LOGIN_WITH_EMAIL,
            "ENABLE_USER_LOGIN_WITH_CAS": settings.ENABLE_USER_LOGIN_WITH_CAS,
            "ENABLE_USER_REGISTER": settings.ENABLE_USER_REGISTER,
            "SYSTEM_VERSION": settings.SYSTEM_VERSION,
            "SERVER_EMAIL_ENABLED": settings.SERVER_EMAIL_ENABLED,
        }

        return ResponseModel.success(data=system_info, msg="获取系统信息成功")
    except Exception as e:
        logger.error(f"获取系统信息失败: {e}")
        return ResponseModel.error(msg="获取系统信息失败", code=500)
