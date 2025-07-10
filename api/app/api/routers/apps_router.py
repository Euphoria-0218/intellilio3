from typing import List, Union
from fastapi import APIRouter, Query, Request
from app.core.auth.token import UserPayloadDep
from app.db import SessionDep
from app.crud.app import AppManager
from app.schemas.app import AppOutput, SimpleApp, SimpleAppsArray
from app.schemas.response import ResponseModel, NotFoundErrorModel, DBErrorModel
from app.schemas.error import NotFoundError, DBError
import logging

logger = logging.getLogger(__name__)

apps_router = APIRouter(prefix="/apps", tags=["Apps表 操作接口"])


# 获取符合tags的app
@apps_router.get("/tags", response_model=ResponseModel[SimpleAppsArray | None])
async def get_apps_by_tags(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    tags: Union[List[str], None] = Query(default=None),
    page: int = 1,
    per_page: int = 10,
):
    try:
        res = AppManager.get_apps_by_tags(
            session=session, tags=tags, page=page, per_page=per_page
        )

        for app in res["apps"]:
            app.id = str(app.id)
        return ResponseModel.success(
            data={
                "total_pages": res["total_pages"],
                "page": res["page"],
                "per_page": res["per_page"],
                "items": res["apps"],
            },
            msg="获取成功",
        )
    except NotFoundError as e:
        # 处理未找到资源的错误
        logger.warning("warning: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        # 处理数据库操作异常
        logger.error("error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        return ResponseModel.error(msg=str(e), code=500)


# 获取推荐app
@apps_router.get("/recommend", response_model=ResponseModel[List[SimpleApp] | None])
async def get_recommend_apps(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
):
    try:
        res = AppManager.recommend_apps(session=session)
        return ResponseModel.success(res)
    except NotFoundError as e:
        # 处理未找到资源的错误
        logger.warning("warning: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        # 处理数据库操作异常
        logger.error("error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        return ResponseModel.error(msg=str(e), code=500)


# 获取默认apps，即index为1的app
@apps_router.get("/default", response_model=ResponseModel[AppOutput | None])
async def get_default_app(
    request: Request, session: SessionDep, payload: UserPayloadDep
):
    try:
        res = AppManager.default_app(session=session)
        res.id = str(res.id)
        return ResponseModel.success(res)
    except NotFoundError as e:
        # 处理未找到资源的错误
        logger.warning("warning: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        # 处理数据库操作异常
        logger.error("error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500)


@apps_router.get("/app/{id}", response_model=ResponseModel[AppOutput | None])
async def get_one_app(
    request: Request, id: str, session: SessionDep, payload: UserPayloadDep
):
    try:
        uuid = id  # UUID(id)
        res = AppManager.get_app_by_id(session=session, app_id=uuid)
        return ResponseModel.success(res)
    except NotFoundError as e:
        # 处理未找到资源的错误
        logger.warning("warning: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        # 处理数据库操作异常
        logger.error("error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        return ResponseModel.error(msg=str(e), code=500)


# 获取所有app，使用pydantic模型进行过滤
@apps_router.get("/app", response_model=ResponseModel[SimpleAppsArray | None])
async def get_all_apps(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    page: int = 1,
    per_page: int = 10,
):
    try:
        res = AppManager.get_all_apps(session=session, page=page, per_page=per_page)

        for app in res["apps"]:
            app.id = str(app.id)
        return ResponseModel.success(
            data={
                "total_pages": res["total_pages"],
                "page": res["page"],
                "per_page": res["per_page"],
                "items": res["apps"],
            },
            msg="获取成功",
        )
    except NotFoundError as e:
        # 处理未找到资源的错误
        logger.warning("warning: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        # 处理数据库操作异常
        logger.error("error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error("error: %s", e)
        return ResponseModel.error(msg=str(e), code=500)


@apps_router.get("/search", response_model=ResponseModel[SimpleAppsArray | None])
async def search_app(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    search: str = "",
    page: int = 1,
    per_page: int = 10,
):
    try:
        search_res = AppManager.search_apps(
            session=session, query=search, page=page, per_page=per_page
        )
        for app in search_res["apps"]:
            app.id = str(app.id)
        return ResponseModel.success(
            data={
                "total_pages": search_res["total_pages"],
                "page": search_res["page"],
                "per_page": search_res["per_page"],
                "items": search_res["apps"],
            },
            msg="获取成功",
        )
    except NotFoundError as e:
        logger.warning("warning: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except Exception as e:
        logger.error("error: %s", e)
        return ResponseModel.error(msg=str(e), code=500)


@apps_router.get("/tags/all", response_model=ResponseModel[List[str] | None])
async def get_all_tags(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
):
    """获取所有app的标签（不重复）"""
    try:
        tags = AppManager.get_all_tags(session=session)
        return ResponseModel.success(data=tags, msg="获取所有标签成功")
    except NotFoundError as e:
        # 处理未找到资源的错误
        logger.error("error: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except Exception as e:
        logger.error("error: %s", e)
        return ResponseModel.error(msg=str(e), code=500)
