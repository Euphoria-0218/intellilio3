import io
import json
from fastapi import APIRouter, HTTPException, Request, UploadFile, File
from fastapi.responses import StreamingResponse
from app.core.auth.token import UserPayloadDep
from app.core.apps.BaseApp import config_app_api_key
from app.core.apps.ChatApp import ChatApp
from app.crud.userapp import UserAppManager
from app.db.db import SessionDep
from app.schemas.dify import DifyCreatMessage
import logging
from app.core.limiter import limiter
from app.schemas.error import DBError, InputValidationError, NotFoundError
from app.schemas.response import (
    DBErrorModel,
    NotFoundErrorModel,
    ResponseModel,
    ValidationErrorModel,
)
from app.core.config import settings

logger = logging.getLogger(__name__)


chat_router = APIRouter(prefix="/agents/chat", tags=["智能体应用 chat"])

DEFAULT_APP_API_KEY = settings.SERVER_DEFAULT_APP_API_KEY


@chat_router.post("/chat")
@limiter.limit("30/minute")
async def create_session(
    request: Request,
    new_session: DifyCreatMessage,
    session: SessionDep,
    payload: UserPayloadDep,
    app_type: str | None = None,
):
    try:

        if app_type == "local":
            api_key = config_app_api_key(new_session.app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY

            new_session.inputs["prompt"] = UserAppManager.get_user_app_raw_by_id(
                id=new_session.app_id, session=session
            ).prompt
        dify = ChatApp(api_key)

        async def event_stream():
            try:
                async for chunk in dify.create_session(
                    query=new_session.query,
                    inputs=new_session.inputs,
                    response_mode=new_session.response_mode,
                    user=payload["id"],
                    conversation_id=new_session.conversation_id,
                    files=new_session.files,
                    auto_generate_name=new_session.auto_generate_name,
                ):
                    # 转换为标准 SSE 格式
                    event_data = {
                        "status": "success",
                        "data": chunk,
                        "msg": "penning",
                        "code": 200,
                    }

                    yield f"data: {json.dumps(event_data)}\n\n"

            except Exception as e:
                logging.error("streaming error: %s", e)
                error_event = {
                    "status": "error",
                    "data": {},
                    "msg": str(e),
                    "code": 500,
                }
                yield f"data: {json.dumps(error_event)}\n\n"

        return StreamingResponse(
            event_stream(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",  # 禁用代理缓冲
            },
        )
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"Error creating chat session: {str(e)}")
        return ResponseModel.error(msg="Failed to validate ticket", code=500)


@chat_router.post("/files/upload")
@limiter.limit("30/minute")
async def updata_file(
    request: Request,
    app_id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    file: UploadFile = File(),
    app_type: str | None = None,
):
    try:
        file_content = await file.read()
        file_tmp = (file.filename, io.BytesIO(file_content), file.content_type)

        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY
        dify = ChatApp(api_key)

        answer = await dify.updata_file(file=file_tmp, user=payload["id"])
        if type(answer) == dict:
            if answer.get("code", False):
                raise HTTPException(status_code=500, detail=answer)
        return ResponseModel.success(data=answer, msg="成功上传文件")
    except FileNotFoundError:
        return NotFoundErrorModel(msg="文件未找到")
    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"Error uploading file: {str(e)}")
        return ResponseModel.error(msg=f"服务器内部错误", code=500)


@chat_router.post("/chat/{task_id}/stop")
async def stop_responding(
    request: Request,
    app_id: str,
    task_id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    app_type: str | None = None,
):
    try:
        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY

        dify = ChatApp(api_key)
        answer = await dify.stop_responding(task_id=task_id, user=payload["id"])
        return ResponseModel.success(data=answer, msg="成功停止会话")
    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"Error stopping chat session: {str(e)}")
        return ResponseModel.error(msg="服务器内部错误", code=500)


@chat_router.post("/messages/{message_id}/feedbacks")
@limiter.limit("45/minute")
async def feedback_message(
    request: Request,
    app_id: str,
    message_id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    rating: str | None = None,
    content: str = "",
    app_type: str | None = None,
):
    try:
        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY
        dify = ChatApp(api_key)

        answer = await dify.feedback_message(
            message_id=message_id,
            rating=rating,
            user=payload["id"],
            content=content,
        )
        return ResponseModel.success(answer)
    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"Error providing feedback: {str(e)}")
        return ResponseModel.error(msg="服务器内部错误", code=500)


@chat_router.get("/messages/{message_id}/suggested")
@limiter.limit("30/minute")
async def get_next_suggest_question(
    request: Request,
    app_id: str,
    message_id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    app_type: str = "local",
):
    try:
        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY
        dify = ChatApp(api_key)
        answer = await dify.get_next_suggest_question(
            message_id=message_id, user=payload["id"]
        )
        return ResponseModel.success(answer)
    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="服务器内部错误", code=500)


@chat_router.get("/messages")
@limiter.limit("60/minute")
async def get_history_messages(
    request: Request,
    app_id: str,
    conversation_id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    first_id: str = "",
    limit: int = 50,
    app_type: str = "local",
):
    """
    滚动加载历史聊天记录

    Args:
        app_id: 应用ID
        conversation_id: 会话ID
        first_id: 当前页第一条聊天记录的ID，默认为空（获取最新记录）
        limit: 一次返回多少条记录，默认20条
        app_type: 应用类型

    Returns:
        成功: 返回聊天记录列表（倒序，最新的在前）
        失败: 返回错误信息
    """
    try:
        # 参数验证
        if not conversation_id or not conversation_id.strip():
            raise InputValidationError("会话ID不能为空")

        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY

        dify = ChatApp(api_key)

        logger.info(
            f"获取历史消息请求",
            extra={
                "user_id": payload["id"],
                "conversation_id": conversation_id,
                "first_id": first_id,
                "limit": limit,
            },
        )

        result = await dify.get_history_messages(
            conversation_id=conversation_id,
            user_id=payload["id"],
            first_id=first_id,
            limit=limit,
        )

        return ResponseModel.success(
            data=result, msg=f"成功获取 {len(result.get('data', []))} 条历史消息"
        )
    except InputValidationError as e:
        logger.error(f"Input validation error: {str(e)}")
        return ValidationErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(
            f"获取历史消息失败: {str(e)}",
            extra={
                "user_id": payload["id"],
                "conversation_id": conversation_id,
                "first_id": first_id,
                "limit": limit,
            },
        )
        return ResponseModel.error(msg="获取历史消息失败", code=500)


@chat_router.get("/conversations")
@limiter.limit("30/minute")
async def get_session_list(
    request: Request,
    app_id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    last_id: str = "",
    limit: int = 20,
    sort_by: str = "-created_at",
    app_type: str | None = None,
):
    """
    获取会话列表（支持滚动加载）

    Args:
        app_id: 应用ID
        last_id: 上一页最后一条会话的ID，默认为空（获取最新会话）
        limit: 一次返回多少条会话，默认20条
        sort_by: 排序方式，可选值：created_at, -created_at, updated_at, -updated_at
        app_type: 应用类型

    Returns:
        成功: 返回会话列表
        失败: 返回错误信息
    """
    try:
        # 参数验证
        if limit <= 0 or limit > 50:
            limit = 20  # 限制每页最多50条

        valid_sort_options = ["created_at", "-created_at", "updated_at", "-updated_at"]
        if sort_by not in valid_sort_options:
            sort_by = "-created_at"  # 默认按创建时间倒序

        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY

        dify = ChatApp(api_key)

        logger.info(
            f"获取会话列表请求",
            extra={
                "user_id": payload["id"],
                "last_id": last_id,
                "limit": limit,
                "sort_by": sort_by,
            },
        )

        result = await dify.get_session_list(
            user=payload["id"], last_id=last_id, limit=limit, sort_by=sort_by
        )

        # 构建响应数据
        response_data = {
            "conversations": result.get("data", []),
            "has_more": result.get("has_more", False),
            "limit": limit,
            "last_id": last_id,
            "sort_by": sort_by,
            "total": len(result.get("data", [])),
        }

        return ResponseModel.success(
            data=response_data, msg=f"成功获取 {len(result.get('data', []))} 个会话"
        )

    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(
            f"获取会话列表失败: {str(e)}",
            extra={
                "user_id": payload["id"],
                "last_id": last_id,
                "limit": limit,
                "sort_by": sort_by,
            },
        )
        return ResponseModel.error(msg="服务器内部错误", code=500)


@chat_router.delete("/conversations/{conversation_id}")
@limiter.limit("30/minute")
async def delete_session(
    request: Request,
    app_id: str,
    conversation_id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    app_type: str | None = None,
):
    """
    删除会话

    Args:
        app_id: 应用ID
        conversation_id: 会话ID
        app_type: 应用类型

    Returns:
        成功: 返回删除结果
        失败: 返回错误信息
    """
    try:
        if not conversation_id or not conversation_id.strip():
            raise InputValidationError("会话ID不能为空")

        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY

        dify = ChatApp(api_key)

        result = await dify.delete_session(
            conversation_id=conversation_id, user=payload["id"]
        )

        return ResponseModel.success(data=result, msg="成功删除会话")

    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except InputValidationError as e:
        logger.error(f"Input validation error: {str(e)}")
        return ValidationErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"删除会话失败: {str(e)}")
        return ResponseModel.error(msg="服务器内部错误", code=500)


@chat_router.post("/conversations/{conversation_id}/rename")
@limiter.limit("30/minute")
async def rename_session(
    request: Request,
    app_id: str,
    conversation_id: str,
    session: SessionDep,
    payload: UserPayloadDep,
    name: str = "",
    auto_generate: bool = True,
    app_type: str | None = None,
):
    """
    重命名会话

    Args:
        app_id: 应用ID
        conversation_id: 会话ID
        name: 新的会话名称
        auto_generate: 是否自动生成名称
        app_type: 应用类型

    Returns:
        成功: 返回重命名结果
        失败: 返回错误信息
    """
    try:
        if not conversation_id or not conversation_id.strip():
            raise InputValidationError("会话ID不能为空")

        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY

        dify = ChatApp(api_key)

        result = await dify.rename_session(
            conversation_id=conversation_id,
            name=name,
            auto_generate=auto_generate,
            user=payload["id"],
        )

        return ResponseModel.success(data=result, msg="成功重命名会话")

    except InputValidationError as e:
        logger.error(f"Input validation error: {str(e)}")
        return ValidationErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error(f"App configuration not found: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"Database error: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"重命名会话失败: {str(e)}")
        return ResponseModel.error(msg="服务器内部错误", code=500)
