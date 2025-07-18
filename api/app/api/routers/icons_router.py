from fastapi import APIRouter, HTTPException, Request, Depends
from fastapi.responses import FileResponse
from app.schemas.error import (
    DBError,
    InputValidationError,
    NotFoundError,
    UnauthorizedError,
)
from app.crud.user import UserManager
from app.db import SessionDep
import os
from app.core.config import settings
from app.crud.file import IconManager
from app.core.auth.token import UserPayloadDep, verify_access_token
import logging
from app.models.models import Icon as IconModel
from fastapi import UploadFile, File
import os
from app.core.limiter import limiter
from app.utils.file import (
    generate_user_icon_url,
    get_static_app_icon_path,
    get_user_app_icon_path,
    get_user_app_icon_save_dir,
    verify_signature,
    get_default_icon_path,
)
from app.schemas.response import (
    DBErrorModel,
    NotFoundErrorModel,
    ResponseModel,
    UnauthorizedErrorModel,
    ValidationErrorModel,
)
from uuid import uuid4
from datetime import datetime
from PIL import Image
import io
from app.core.limiter import limiter

logger = logging.getLogger(__name__)

icons_router = APIRouter(prefix="/icons", tags=["icons"])

ALLOWED_IMAGE_TYPES = {"jpg", "jpeg", "png", "gif", "webp"}  # 允许的图片类型
ALLOWED_IMAGE_CONTENT_TYPES = {
    "image/jpg",
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
}  # 允许的图片类型


@icons_router.get("/static/{file_name}")
@limiter.limit("60/minute")
async def get_static_app_icon(file_name: str, request: Request, signature: str):
    try:
        # 安全检查1: 验证文件类型
        file_ext = file_name.split(".")[-1].lower()
        if file_ext not in ALLOWED_IMAGE_TYPES:
            raise InputValidationError("不支持的文件类型")

        # 安全检查2: 验证签名URL (如果提供了签名参数)
        if signature:
            if not verify_signature(file_name, signature):
                raise UnauthorizedError("无效的签名")

        # 安全检查3: 验证Referer (可选)
        referer = request.headers.get("referer")
        if referer and settings.SERVER_CORS_URL not in referer:
            raise UnauthorizedError("未经授权的来源")

        # 构建完整文件路径
        file_path = get_static_app_icon_path(file_name)

        # 检查文件是否存在
        if not os.path.exists(file_path):
            raise NotFoundError("文件不存在")

        media_type = f"image/{file_ext}" if file_ext != "jpg" else "image/jpeg"

        return FileResponse(
            path=file_path,
            filename=file_name,
            media_type=media_type,
            headers={
                "Cache-Control": "max-age=31536000, public, immutable",
                "Expires": "access plus 1 year",
            },
            content_disposition_type="inline",
        )

    except InputValidationError as e:
        logger.error(f"处理文件 {file_name} 验证时出错: {e}")
        return ValidationErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error(f"处理文件 {file_name} 找不到文件时出错: {e}")
        return NotFoundErrorModel(msg=str(e))
    except UnauthorizedError as e:
        logger.error(f"处理文件 {file_name} 授权时出错: {e}")
        return UnauthorizedErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"处理文件 {file_name} 请求时出错: {e}")
        return ResponseModel.error(msg=str(e), code=500).model_dump()


@icons_router.get("/user/{icon_id}")
@limiter.limit("60/minute")
async def get_user_app_icon(
    icon_id: str, request: Request, session: SessionDep, signature: str
):
    try:
        # 查数据库
        icon = IconManager.get_icon_by_id(session, icon_id)
        if not icon:
            raise NotFoundError("图标不存在")
        if not icon.enable:
            # 被禁用，返回违禁图案
            banned_path = get_default_icon_path("banned")
            if not os.path.exists(banned_path):
                raise NotFoundError("违禁图案不存在")
            return FileResponse(
                path=banned_path, filename="banned.png", media_type="image/png"
            )
        # 安全检查1: 验证文件类型
        file_ext = icon.extension.lstrip(".").lower()
        if file_ext not in ALLOWED_IMAGE_TYPES:
            raise InputValidationError("不支持的文件类型")
        # 安全检查2: 验证签名URL (如果提供了签名参数)
        if signature:
            if not verify_signature(icon_id, signature):
                raise UnauthorizedError("无效的签名")
        # 安全检查3: 验证Referer (可选)
        referer = request.headers.get("referer")
        if referer and settings.SERVER_CORS_URL not in referer:
            raise UnauthorizedError("未经授权的来源")
        # 构建完整文件路径
        file_path = get_user_app_icon_path(icon_id, icon.extension)
        if not os.path.exists(file_path):
            raise NotFoundError("文件不存在")
        media_type = f"image/{file_ext}" if file_ext != "jpg" else "image/jpeg"
        return FileResponse(
            path=file_path,
            filename=icon.name,
            media_type=media_type,
            headers={
                "Cache-Control": "max-age=31536000, public, immutable",
                "Expires": "access plus 1 year",
            },
            content_disposition_type="inline",
        )
    except InputValidationError as e:
        logger.error(f"处理文件 {icon_id} 验证时出错: {e}")
        return ValidationErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error(f"处理文件 {icon_id} 找不到文件时出错: {e}")
        return NotFoundErrorModel(msg=str(e))
    except UnauthorizedError as e:
        logger.error(f"处理文件 {icon_id} 授权时出错: {e}")
        return UnauthorizedErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"处理文件 {icon_id} 请求时出错: {e}")
        return ResponseModel.error(msg=str(e), code=500).model_dump()


@icons_router.get("/icon/{id}")
async def get_icon(
    request: Request, id: str, session: SessionDep, payload: UserPayloadDep
):
    try:
        res = IconManager.get_icon_by_id(session=session, id=id)
        return ResponseModel.success(
            data={"info": res, "url": generate_user_icon_url(id)}, msg="获取图标成功"
        ).model_dump()
    except NotFoundError as e:
        logger.error(f"获取图标失败: {e}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"获取图标失败: {e}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"获取图标失败: {e}")
        return ResponseModel.error(msg="获取图标失败", code=500).model_dump()


@icons_router.post("/upload")
@limiter.limit("10/minute")
async def upload_icon(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    file: UploadFile = File(...),
):
    try:
        if file.content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
            raise InputValidationError("不支持的图片类型")
        file_content = await file.read()
        size = len(file_content)
        if size > 2 * 1024 * 1024:
            raise InputValidationError("图片过大")
        icon_id = str(uuid4())

        ext = os.path.splitext(file.filename)[-1].lower()
        save_dir = get_user_app_icon_save_dir()
        os.makedirs(save_dir, exist_ok=True)
        save_path = os.path.join(save_dir, f"{icon_id}{ext}")

        with open(save_path, "wb") as f:
            f.write(file_content)

        icon = IconModel(
            id=icon_id,
            enable=True,
            name=f"{icon_id}{ext}",
            size=size,
            extension=ext,
            mime_type=file.content_type,
            created_by=payload["id"],
        )
        IconManager.create_icon(session, icon)
        url = generate_user_icon_url(icon_id)
        return ResponseModel.success(
            data={"icon_id": icon_id, "url": url}, msg="上传成功"
        ).model_dump()
    except InputValidationError as e:
        logger.error(f"上传图标失败: {e}")
        return ValidationErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"上传图标失败: {e}")
        return ResponseModel.error(msg="上传图标失败", code=500).model_dump()


@icons_router.post("/user/upload")
@limiter.limit("10/minute")
async def upload_user_icon(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    file: UploadFile = File(...),
):
    try:
        if file.content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
            raise InputValidationError("不支持的图片类型")
        file_content = await file.read()
        size = len(file_content)
        if size > 2 * 1024 * 1024:
            raise InputValidationError("图片过大")
        icon_id = str(uuid4())

        ext = os.path.splitext(file.filename)[-1].lower()
        save_dir = get_user_app_icon_save_dir()
        os.makedirs(save_dir, exist_ok=True)
        save_path = os.path.join(save_dir, f"{icon_id}{ext}")

        with open(save_path, "wb") as f:
            f.write(file_content)

        icon = IconModel(
            id=icon_id,
            enable=True,
            name=f"{icon_id}{ext}",
            size=size,
            extension=ext,
            mime_type=file.content_type,
            created_by=payload["id"],
        )
        IconManager.create_icon(session, icon)

        if UserManager.update_user_icon(session, payload["id"], icon_id):
            url = generate_user_icon_url(icon_id)
            return ResponseModel.success(
                data={"icon_id": icon_id, "url": url}, msg="上传成功"
            )
        else:
            return ResponseModel.error(msg="更新用户头像失败", code=500)
    except InputValidationError as e:
        logger.error(f"上传用户图标失败: {e}")
        return ValidationErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"上传用户图标失败: {e}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"上传用户图标失败: {e}")
        return ResponseModel.error(msg="上传用户图标失败", code=500).model_dump()
