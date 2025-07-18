import io
import json
from fastapi import APIRouter, HTTPException, Request, UploadFile, File
from fastapi.responses import StreamingResponse
from app.schemas.error import DBError, NotFoundError, ServiceUnavailableError
from app.core.auth.token import UserPayloadDep
from app.core.apps.BaseApp import config_app_api_key
from app.core.apps.AgentApp import AgentApp
from app.crud.userapp import UserAppManager
from app.db.db import SessionDep
from app.schemas.dify import DifyCreatMessage
import logging
from app.core.limiter import limiter
from app.schemas.response import (
    DBErrorModel,
    NotFoundErrorModel,
    ResponseModel,
    ServiceUnavailableErrorModel,
    ValidationErrorModel,
)
from app.core.config import settings

logger = logging.getLogger(__name__)

agent_router = APIRouter(prefix="/agents/agent", tags=["Agent 智能体应用"])

DEFAULT_APP_API_KEY = settings.SERVER_DEFAULT_APP_API_KEY


@agent_router.post("/chat")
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
        agent = AgentApp(api_key)

        async def event_stream():
            try:
                async for chunk in agent.create_session(
                    query=new_session.query,
                    inputs=new_session.inputs,
                    response_mode=new_session.response_mode,
                    user=payload["id"],
                    conversation_id=new_session.conversation_id,
                    files=new_session.files,
                    auto_generate_name=new_session.auto_generate_name,
                ):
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
                "X-Accel-Buffering": "no",
            },
        )
    except NotFoundError as e:
        logger.error(f"应用未找到: {e}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"数据库错误: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        return ResponseModel.error(msg="Failed to validate ticket", code=500)


@agent_router.post("/files/upload")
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
        agent = AgentApp(api_key)
        answer = await agent.updata_file(file=file_tmp, user=payload["id"])
        if type(answer) == dict:
            if answer.get("code", False):
                raise HTTPException(status_code=500, detail=answer)
        return ResponseModel.success(data=answer, msg="成功上传文件")
    except NotFoundError as e:
        logger.error(f"应用未找到: {file.filename}")
        return NotFoundErrorModel(msg=str(e))
    except FileNotFoundError:
        logger.error(f"文件未找到: {file.filename}")
        return NotFoundErrorModel(msg="文件未找到")
    except DBError as e:
        logger.error(f"数据库错误: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        return ResponseModel.error(msg="上传文件失败", code=500)


@agent_router.post("/chat/{task_id}/stop")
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
        agent = AgentApp(api_key)
        answer = await agent.stop_responding(task_id=task_id, user=payload["id"])
        return ResponseModel.success(data=answer, msg="成功停止会话")
    except ServiceUnavailableError as e:
        logger.error(f"停止会话失败: {str(e)}")
        return ServiceUnavailableErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error(f"应用未找到: {app_id}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"数据库错误: {str(e)}")
        return DBErrorModel(msg=str(e))
    except Exception as e:
        return ResponseModel.error(msg="停止会话失败", code=500)


@agent_router.post("/messages/{message_id}/feedbacks")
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
        agent = AgentApp(api_key)
        answer = await agent.feedback_message(
            message_id=message_id,
            rating=rating,
            user=payload["id"],
            content=content,
        )
        return ResponseModel.success(answer)
    except NotFoundError as e:
        logger.error(f"应用未找到: {app_id}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"数据库错误: {str(e)}")
        return DBErrorModel(msg=str(e))
    except ServiceUnavailableError as e:
        logger.error(f"反馈消息失败: {str(e)}")
        return ServiceUnavailableErrorModel(msg=str(e))
    except Exception as e:
        return ResponseModel.error(msg="Failed to validate ticket", code=500)


@agent_router.get("/messages/{message_id}/suggested")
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
        agent = AgentApp(api_key)
        answer = await agent.get_next_suggest_question(
            message_id=message_id, user=payload["id"]
        )
        return ResponseModel.success(answer)
    except NotFoundError as e:
        logger.error(f"应用未找到: {app_id}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"数据库错误: {str(e)}")
        return DBErrorModel(msg=str(e))
    except ServiceUnavailableError as e:
        logger.error(f"获取建议问题失败: {str(e)}")
        return ServiceUnavailableErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(msg="获取建议问题失败", code=500)


@agent_router.get("/messages")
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
    try:
        if not conversation_id or not conversation_id.strip():
            return ValidationErrorModel(msg="会话id不能为空")
        if app_type == "local":
            api_key = config_app_api_key(app_id, session)
        else:
            api_key = DEFAULT_APP_API_KEY
        agent = AgentApp(api_key)
        logger.info(
            f"获取Agent历史消息请求",
            extra={
                "user_id": payload["id"],
                "conversation_id": conversation_id,
                "first_id": first_id,
                "limit": limit,
            },
        )
        result = await agent.get_history_messages(
            conversation_id=conversation_id,
            user_id=payload["id"],
            first_id=first_id,
            limit=limit,
        )
        return ResponseModel.success(
            data=result, msg=f"成功获取 {len(result.get('data', []))} 条历史消息"
        )
    except NotFoundError as e:
        logger.error(f"应用未找到: {app_id}")
        return NotFoundErrorModel(msg=str(e))
    except DBError as e:
        logger.error(f"数据库错误: {str(e)}")
        return DBErrorModel(msg=str(e))
    except ServiceUnavailableError as e:
        logger.error(f"获取历史消息失败: {str(e)}")
    except Exception as e:
        logger.error(
            f"获取Agent历史消息失败: {str(e)}",
            extra={
                "user_id": payload["id"],
                "conversation_id": conversation_id,
                "first_id": first_id,
                "limit": limit,
            },
        )
        return ResponseModel.error(msg="获取历史消息失败", code=500)
