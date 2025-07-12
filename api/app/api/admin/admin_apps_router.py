from typing import List, Union
from fastapi import APIRouter, HTTPException, Query, Request, Depends
from sqlalchemy.orm import Session
from app.schemas.error import DBError, NotFoundError
from app.core.auth.token import AdminPayloadDep, UserPayloadDep, verify_access_token
from app.db import get_db
from app.crud.app import AppManager
from app.schemas.app import AppCreate, AppResponse, AppsResponse
from app.schemas.response import (
    DBErrorModel,
    NotFoundErrorModel,
    ResponseModel,
    UnauthorizedErrorModel,
)
import logging

logger = logging.getLogger(__name__)

admin_apps_router = APIRouter(prefix="/admin/apps", tags=["管理员 应用管理接口"])


@admin_apps_router.post("/app/")
async def add_one_app(
    request: Request,
    new_app: AppCreate,
    payload: AdminPayloadDep,
    db: Session = Depends(get_db),
):
    try:
        AppManager.create_app(
            session=db,
            name=new_app.name,
            author=new_app.author,
            tags=new_app.tags,
            mode=new_app.mode,
            status=new_app.status,
            source=new_app.source,
            icon=new_app.icon,
            api_key=new_app.api_key,
            description=new_app.description,
            app_extra_info=(
                new_app.extraInfo.model_dump()
                if hasattr(new_app.extraInfo, "model_dump")
                else dict(new_app.extraInfo)
            ),
        )
        return ResponseModel.success(msg="Created data executed")
    except DBError as e:
        logger.error("error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        return ResponseModel.error(msg="服务器内部错误", code=500)


@admin_apps_router.delete("/app/{id}")
async def delete_one_app(
    request: Request,
    id: str,
    payload: AdminPayloadDep,
    db: Session = Depends(get_db),
):
    try:
        res = AppManager.delete_app(session=db, app_id=id)
        return {
            "status": "success",
            "data": {"is_existing": res},
            "msg": "Deleted data executed",
            "code": 200,
        }
    except NotFoundError as e:
        logger.error("error: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error("error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        return ResponseModel.error(msg="服务器内部错误", code=500)


@admin_apps_router.post("/app/{id}/status")
async def update_one_app_status(
    request: Request,
    id: str,
    new_status: bool,
    payload: AdminPayloadDep,
    db: Session = Depends(get_db),
):
    try:
        res = AppManager.update_app_status(session=db, app_id=id, new_status=new_status)
        return ResponseModel.success(data=res, msg="更新应用状态成功")
    except NotFoundError as e:
        logger.error("error: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error("error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error("error: %s", e)
        return ResponseModel.error(msg="服务器内部错误", code=500)
