import logging
import re
from fastapi import APIRouter, Query, Request, Depends
from app.crud.userapp import UserAppManager
from app.models.models import UserApp
from app.db import SessionDep
from app.core.auth.token import UserPayloadDep, verify_access_token
from app.schemas.response import (
    DBErrorModel,
    NotFoundErrorModel,
    ResponseModel,
    UnauthorizedErrorModel,
)
from app.schemas.userapp import (
    UserAppArray,
    UserAppCreate,
    UserAppOutput,
    UserAppSimpleArray,
)
from app.utils.file import get_userapp_icon_url
from app.schemas.error import DBError, NotFoundError

userapps_router = APIRouter(prefix="/userapps", tags=["userapps"])
logger = logging.getLogger(__name__)


@userapps_router.post("/add")
async def add_user_app(
    request: Request,
    user_app_input: UserAppCreate,
    session: SessionDep,
    payload: UserPayloadDep,
):
    try:
        user_app = UserApp(
            owner_id=payload["id"],
            prompt=user_app_input.prompt,
            name=user_app_input.name,
            author="",  # 作者名称将动态获取，这里可以设置为空字符串
            description=user_app_input.description,
            mode="userchat",
            icon=user_app_input.icon,
            is_public=user_app_input.is_public,
            status=True,
            tags=user_app_input.tags,
            extraInfo=(
                user_app_input.extraInfo.model_dump()
                if hasattr(user_app_input.extraInfo, "model_dump")
                else dict(user_app_input.extraInfo)
            ),
        )

        if UserAppManager.create_user_app(session=session, user_app=user_app):
            return ResponseModel.success(msg="添加用户App成功")
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"添加用户App失败: {e}")
        return ResponseModel.error(msg="添加用户App失败", code=500)


@userapps_router.get("/one/{id}", response_model=ResponseModel[UserAppOutput])
async def get_user_app(
    request: Request, id: str, session: SessionDep, payload: UserPayloadDep
):
    try:
        data = UserAppManager.get_user_app_by_id(session=session, id=id)
        data["icon"] = get_userapp_icon_url(data["icon"])
        return ResponseModel.success(data=data, msg="获取用户App成功")
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"获取用户App失败: {e}")
        return ResponseModel.error(msg="获取用户App失败", code=500)


@userapps_router.post("/update/{id}")
async def update_user_app(
    request: Request,
    id: str,
    app_update: dict,
    session: SessionDep,
    payload: UserPayloadDep,
):
    try:
        # 使用原始对象进行权限检查
        if app_update.get("icon"):
            if app_update["icon"].startswith("http"):
                # 从URL中提取UUID: /icons/user/{uuid}?signature=...
                url_uuid_match = re.search(
                    r"/([0-9a-fA-F-]{32,36})\?", app_update["icon"]
                )
                if url_uuid_match:
                    app_update["icon"] = url_uuid_match.group(1)

        app = UserAppManager.get_user_app_raw_by_id(session=session, id=id)
        if not app or str(app.owner_id) != str(payload["id"]):
            return UnauthorizedErrorModel(msg="无权限修改该App")
        res = UserAppManager.update_user_app(session=session, id=id, **app_update)
        return ResponseModel.success(data=res, msg="更新用户App成功")
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="更新用户App失败", code=500)


@userapps_router.post("/delete/{id}")
async def delete_user_app(
    request: Request, id: str, session: SessionDep, payload: UserPayloadDep
):
    try:
        # 使用原始对象进行权限检查
        app = UserAppManager.get_user_app_raw_by_id(session=session, id=id)
        if not app or str(app.owner_id) != str(payload["id"]):
            return UnauthorizedErrorModel(msg="无权限修改该App")
        UserAppManager.delete_user_app(session=session, id=id)
        return ResponseModel.success(msg="删除用户App成功")
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="删除用户App失败", code=500)


@userapps_router.get("/current/all", response_model=ResponseModel[UserAppSimpleArray])
async def list_my_user_apps(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    page: int = 1,
    per_page: int = 10,
):
    try:
        result = UserAppManager.list_user_apps(
            session=session,
            owner_id=payload["id"],
            limit=per_page,
            offset=(page - 1) * per_page,
        )
        return ResponseModel.success(
            data={
                "total_pages": result["total_pages"],
                "page": page,
                "per_page": per_page,
                "items": result["apps"],
            },
            msg="获取我的App列表成功",
        )
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"获取我的App列表失败: {e}")
        return ResponseModel.error(msg="获取我的App列表失败", code=500)


@userapps_router.get("/public", response_model=ResponseModel[UserAppSimpleArray])
async def list_public_apps(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    page: int = 1,
    per_page: int = 10,
):
    try:
        result = UserAppManager.list_public_apps(
            session=session, limit=per_page, offset=(page - 1) * per_page
        )
        return ResponseModel.success(
            data={
                "total_pages": result["total_pages"],
                "page": page,
                "per_page": per_page,
                "items": result["apps"],
            },
            msg="获取公开App列表成功",
        )
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"获取公开App列表失败: {e}")
        return ResponseModel.error(msg="获取公开App列表失败", code=500)


@userapps_router.get("/search", response_model=ResponseModel[UserAppSimpleArray])
async def search_user_apps(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    query: str = "",
    page: int = 1,
    per_page: int = 10,
):
    try:
        result = UserAppManager.search_user_apps(
            session=session, query=query, limit=per_page, offset=(page - 1) * per_page
        )
        return ResponseModel.success(
            data={
                "total_pages": result["total_pages"],
                "page": page,
                "per_page": per_page,
                "items": result["apps"],
            },
            msg="搜索成功",
        )
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"搜索用户App失败: {e}")
        return ResponseModel.error(msg="搜索失败", code=500)


@userapps_router.get("/tags", response_model=ResponseModel[UserAppSimpleArray])
async def get_userapps_by_tags(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    tags: list[str] = Query(default=None),
    page: int = 1,
    per_page: int = 10,
):
    try:
        result = UserAppManager.list_userapps_by_tags(
            session=session,
            tags=tags or [],
            limit=per_page,
            offset=(page - 1) * per_page,
        )
        return ResponseModel.success(
            data={
                "total_pages": result["total_pages"],
                "page": page,
                "per_page": per_page,
                "items": result["apps"],
            },
            msg="获取成功",
        )
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        return ResponseModel.error(msg="获取失败", code=500)


@userapps_router.get(
    "/tags/all", summary="获取所有标签", description="获取系统中所有唯一的标签列表"
)
async def get_all_tags(request: Request, session: SessionDep, payload: UserPayloadDep):
    """获取所有唯一的标签列表"""
    try:
        tags = UserAppManager.get_all_tags(session=session)
        if not tags:
            logger.warning("没有找到任何标签")
            return NotFoundErrorModel(msg="没有找到任何标签")
        return ResponseModel.success(
            data={"tags": tags, "total_count": len(tags)}, msg="获取标签列表成功"
        )
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"获取标签列表失败: {e}")
        return ResponseModel.error(msg="获取标签列表失败", code=500)


@userapps_router.get(
    "/tags/popular",
    summary="获取热门标签",
    description="获取最受欢迎的标签列表（按使用频率排序）",
)
async def get_popular_tags(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    limit: int = Query(default=20, ge=1, le=100, description="返回的标签数量限制"),
):
    """获取最受欢迎的标签列表"""
    try:
        popular_tags = UserAppManager.get_popular_tags(session=session, limit=limit)
        if not popular_tags:
            logger.warning("没有找到任何热门标签")
            return NotFoundErrorModel(msg="没有找到任何热门标签")
        return ResponseModel.success(
            data={"tags": popular_tags, "total_count": len(popular_tags)},
            msg="获取热门标签成功",
        )
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        return ResponseModel.error(msg="获取热门标签失败", code=500)
