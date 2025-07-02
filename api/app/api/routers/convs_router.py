from uuid import UUID
from fastapi import APIRouter, HTTPException, Request, Depends
from app.core.auth.token import verify_access_token, UserPayloadDep
from app.db import SessionDep
from app.crud.conv import ConvManager
from app.schemas.conv import ConvCreate, ConvOutput, ConvResponse
from app.schemas.error import NotFoundError, DBError
from app.schemas.response import ResponseModel
import logging

from app.utils.time import utc_now_datetime

logger = logging.getLogger(__name__)

convs_router = APIRouter( prefix="/conversations", tags=["Conversions表 操作接口"])


@convs_router.post("/add")
async def add_one_conv(
    request: Request,
    new_conv: ConvCreate,
    session: SessionDep,
    payload: UserPayloadDep
):
    try:
        ConvManager.create_conv(
            session=session,
            conv_id=new_conv.id,
            app_id=new_conv.app_id,
            user_id=payload["id"],
            name=new_conv.name,
            app_type=new_conv.app_type
        )
        return ResponseModel.success(data=None, msg="Created data executed")
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))


@convs_router.get("/delete/{id}")
async def delete_one_conv(
    request: Request,
    id: str,
    session: SessionDep,
    payload: UserPayloadDep
):
    try:
        res = ConvManager.delete_conv(session=session, conv_id=id)
        return ResponseModel.success(res)
    
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))


@convs_router.post("/{id}/update_at")
async def update_one_conv_time(
    request: Request,
    id: str,
    session: SessionDep,
    payload: UserPayloadDep
):
    try:
        res = ConvManager.update_conv_time(session=session, conv_id=id, new_time=utc_now_datetime())
        return ResponseModel.success(res)
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))


@convs_router.post("/{id}/name")
async def update_conv_name(
    request: Request,
    id: str,
    new_name: str,
    session: SessionDep,
    payload: UserPayloadDep
):
    try:
        res = ConvManager.update_conv_name(session=session, conv_id=id, new_name=new_name)
        return ResponseModel.success(res)
    
    except Exception as e:
        # 处理请求过程中出现的错误
        raise HTTPException(status_code=500, detail=str(e))


@convs_router.post("/{id}/pin")
async def pin_conv(
    request: Request,
    id: str,
    session: SessionDep,
    payload: UserPayloadDep
):
    try:
        res = ConvManager.pint_conversation(session=session, conv_id=id)
        return ResponseModel.success(res)
    
    except Exception as e:
        # 处理请求过程中出现的错误
        raise HTTPException(status_code=500, detail=str(e))

@convs_router.get("/get/{id}")
async def get_one_conv(
    request: Request,
    id: str,
    session: SessionDep,
    payload: UserPayloadDep
):
    try:
        uuid = id
        res = ConvManager.get_conv_by_id(session=session, conv_id=uuid ,user_id=payload["id"])
        return ResponseModel.success(res)
    except Exception as e:
        logger.error(str(e))
        raise HTTPException(status_code=500, detail="服务器内部错误")


@convs_router.get("/all")
async def get_user_all_conv(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,

):
    try:
        logger.info("get_user_all_conv", payload)
        res = ConvManager.get_conversations_by_user_id(
            session=session, user_id=payload["id"]
        )
        return ResponseModel.success(res)
    
    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))


@convs_router.get("/recent-apps", summary="获取用户最近使用的应用", description="根据用户最近的会话获取最近三天使用的应用")
async def get_user_recent_apps(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    days: int = 3,
    limit: int = 3
):
    """
    获取用户最近使用的应用
    
    Args:
        days: 最近天数，默认3天
        limit: 返回应用数量限制，默认3个
    
    Returns:
        最近使用的应用列表，包含id、type、name、icon、last_used等信息
    """
    try:
        res = ConvManager.get_user_recent_apps(
            session=session, 
            user_id=payload["id"],
            days=days,
            limit=limit
        )
        return ResponseModel.success(data={
            "apps": res,
            "total_count": len(res),
            "days": days,
            "limit": limit
        }, msg="获取最近使用的应用成功")
    
    except Exception as e:
         logger.error("get_user_recent_apps error: %s", e)
         raise HTTPException(status_code=500, detail=str(e))


@convs_router.get("/pinned", summary="获取置顶会话", description="获取用户的所有置顶会话列表")
async def get_pinned_conversations(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    limit: int = 50
):
    """
    获取用户的所有置顶会话
    
    Args:
        limit: 返回会话数量限制，默认50个
    
    Returns:
        置顶会话列表，包含会话信息、应用图标、应用名称等
    """
    try:
        res = ConvManager.get_pinned_conversations_by_user_id(
            session=session, 
            user_id=payload["id"],
            limit=limit
        )
        return ResponseModel.success(data={
            "conversations": res,
            "total_count": len(res),
            "limit": limit
        }, msg="获取置顶会话成功")
    
    except Exception as e:
        logger.error("get_pinned_conversations error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))