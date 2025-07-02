from typing import List, Union
from fastapi import APIRouter, HTTPException, Query, Request, Depends
from sqlalchemy.orm import Session
from app.core.auth.token import UserPayloadDep, verify_access_token
from app.db import get_db
from app.crud.app import AppManager
from app.schemas.app import AppCreate, AppResponse, AppsResponse
import logging

logger = logging.getLogger(__name__)

admin_apps_router = APIRouter(prefix='/admin/apps', tags=["管理员 应用管理接口"])


@admin_apps_router.post("/app/")
async def add_one_app(
    request: Request,
    new_app: AppCreate,
    payload: UserPayloadDep,
    db: Session = Depends(get_db),
):
    try:
        if payload["role"] == "admin":
            AppManager.create_app(
                db=db,
                name=new_app.name,
                author=new_app.author,
                tags=new_app.tags,
                mode=new_app.mode,
                status=new_app.status,
                source=new_app.source,
                icon=new_app.icon,
                api_key=new_app.api_key,
                opening_statement=new_app.extraInfo.opening_statement,
                suggested_questions=new_app.extraInfo.suggested_questions,
                deepthinking_enabled=new_app.extraInfo.deepthinking_enabled,
                websearch_enabled=new_app.extraInfo.websearch_enabled,
                description=new_app.description,
            )
            return { "msg": "Created data executed" }
        raise HTTPException(status_code=403, detail="无权限")
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))


@admin_apps_router.delete("/app/{id}")
async def delete_one_app(
    request: Request,
    id: str,
    payload: UserPayloadDep,
    db: Session = Depends(get_db),
):
    try:
        if payload["role"] == "admin":
            res = AppManager.delete_app(db=db, app_id=id)
            return {
                "status": "success",
                "data": {"is_existing": res},
                "msg": "Deleted data executed",
                "code": 200,
            }
        raise HTTPException(status_code=403, detail="无权限")
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))

@admin_apps_router.post("/app/{id}/status")
async def update_one_app_status(
    request: Request,
    id: str,
    new_status: bool,
    payload: UserPayloadDep,
    db: Session = Depends(get_db),
):
    if payload["role"] == "admin":
        res = AppManager.update_app_status(db=db, app_id=id, new_status=new_status)
        return res
    raise HTTPException(status_code=403, detail="无权限")

