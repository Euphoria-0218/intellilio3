import logging
from fastapi import APIRouter, Request, Depends, Body
from app.schemas.error import DBError, NotFoundError
from app.crud.community import CommunityPostManager
from app.models.models import CommunityPost
from app.db import SessionDep
from app.core.auth.token import UserPayloadDep, verify_access_token
from app.schemas.response import DBErrorModel, NotFoundErrorModel, ResponseModel
from sqlalchemy import select

community_router = APIRouter(prefix="/community", tags=["community"])

logger = logging.getLogger(__name__)


@community_router.post("/add")
async def add_post(
    request: Request, post: CommunityPost, session: SessionDep, payload: UserPayloadDep
):
    try:
        post.user_id = payload["id"]
        res = CommunityPostManager.create_post(session=session, post=post)
        return ResponseModel.success(data=res, msg="发帖成功").model_dump()
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()


@community_router.get("/{id}")
async def get_post(
    request: Request, id: str, session: SessionDep, payload: UserPayloadDep
):
    try:
        res = CommunityPostManager.get_post_by_id(session=session, id=id)
        return ResponseModel.success(data=res, msg="获取帖子成功").model_dump()
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()


@community_router.post("/{id}/update")
async def update_post(
    request: Request,
    id: str,
    post_update: dict,
    session: SessionDep,
    payload: UserPayloadDep,
):
    try:
        res = CommunityPostManager.update_post(session=session, id=id, **post_update)
        return ResponseModel.success(data=res, msg="更新帖子成功").model_dump()
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()


@community_router.delete("/{id}")
async def delete_post(
    request: Request, id: str, session: SessionDep, payload: UserPayloadDep
):
    try:
        CommunityPostManager.delete_post(session=session, id=id)
        return ResponseModel.success(msg="删除帖子成功").model_dump()
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()


@community_router.get("/search")
async def search_posts(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    keyword: str,
    limit: int = 20,
    offset: int = 0,
):
    try:
        posts = CommunityPostManager.search_posts(
            session=session, keyword=keyword, limit=limit, offset=offset
        )
        # 组装返回数据
        from app.models.models import User

        user_ids = [p.user_id for p in posts]
        users = session.exec(select(User).where(User.id.in_(user_ids))).all()
        user_map = {str(u.id): u for u in users}
        result = []
        for p in posts:
            user = user_map.get(str(p.user_id))
            result.append(
                {
                    **p.model_dump(),
                    "author_icon_id": getattr(user, "icon_id", None),
                    "author_name": getattr(user, "name", None),
                    "liked": payload["id"] in (p.liked_user_ids or []),
                }
            )
        if not result:
            raise NotFoundError("未找到相关帖子")
        return ResponseModel.success(data=result, msg="搜索成功").model_dump()
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"search_posts error: {e}")
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()


@community_router.get("/category/{category}")
async def list_by_category(
    request: Request,
    category: str,
    session: SessionDep,
    payload: UserPayloadDep,
    limit: int = 20,
    offset: int = 0,
):
    try:
        posts = CommunityPostManager.list_by_category(
            session=session, category=category, limit=limit, offset=offset
        )
        from app.models.models import User

        user_ids = [p.user_id for p in posts]
        users = session.exec(select(User).where(User.id.in_(user_ids))).all()
        user_map = {str(u.id): u for u in users}
        result = []
        for p in posts:
            user = user_map.get(str(p.user_id))
            result.append(
                {
                    **p.model_dump(),
                    "author_icon_id": getattr(user, "icon_id", None),
                    "author_name": getattr(user, "name", None),
                    "liked": payload["id"] in (p.liked_user_ids or []),
                }
            )
        if not result:
            raise NotFoundError("未找到相关帖子")
        return ResponseModel.success(data=result, msg="分类查询成功").model_dump()
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"list_by_category error: {e}")
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()


@community_router.get("/featured")
async def list_featured(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    limit: int = 20,
    offset: int = 0,
):
    try:
        res = CommunityPostManager.list_featured(
            session=session, limit=limit, offset=offset
        )
        return ResponseModel.success(data=res, msg="精选查询成功").model_dump()
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"list_featured error: {e}")
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()


@community_router.post("/{id}/like")
async def like_or_unlike_post(
    request: Request,
    id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    liked: bool = Body(..., embed=True),
):
    try:
        if liked:
            res = CommunityPostManager.like_post(
                session=session, id=id, user_id=payload["id"]
            )
            msg = "点赞成功"
        else:
            res = CommunityPostManager.unlike_post(
                session=session, id=id, user_id=payload["id"]
            )
            msg = "取消点赞成功"
        return ResponseModel.success(data=res, msg=msg).model_dump()
    except NotFoundError as e:
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"like_or_unlike_post error: {e}")
        return ResponseModel.error(msg="服务器内部错误", code=500).model_dump()
