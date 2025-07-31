import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from app.api.routers import (
    auth_router,
    apps_router,
    convs_router,
    chat_router,
    files_router,
    profile_router,
    feedbacks_router,
    filter_router,
    utils_router,
    userapps_router,
    icons_router,
    audio_router,
    agent_router,
    heygen_router,
    # community_router
)

from app.api.admin import admin_apps_router, admin_feedbacks_router

from app.api.open import open_profile_router

from sqlalchemy.exc import SQLAlchemyError
from app.core.config import settings, setup_logging
from fastapi.middleware.cors import CORSMiddleware
from app.schemas.response import ResponseModel
from app.schemas.error import (
    NotFoundError,
    DBError,
    ValidationError,
    ConflictError,
    UnauthorizedError,
    ServiceUnavailableError,
    RateLimitExceededError,
    TimeoutError,
    BusinessLogicError,
)

# 日志文件目录
setup_logging(settings.LOG_FILE)
logger = logging.getLogger(__name__)


# 打印config配置信息
logger.log(logging.INFO, settings.model_dump())


app = FastAPI(docs_url=None, redoc_url=None)
# app = FastAPI()

origins = [
    settings.SERVER_CORS_URL,
]

# 添加 CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # 允许所有HTTP方法
    allow_headers=["*"],  # 允许所有请求头
)


# 添加客户端服务路由
app.include_router(auth_router)
app.include_router(files_router)
app.include_router(filter_router)
app.include_router(apps_router)
app.include_router(convs_router)
app.include_router(profile_router)
app.include_router(chat_router)
app.include_router(feedbacks_router)
app.include_router(utils_router)
app.include_router(icons_router)
app.include_router(userapps_router)
app.include_router(audio_router)
app.include_router(agent_router)
app.include_router(heygen_router)

# 添加管理员路由
app.include_router(admin_apps_router)
app.include_router(admin_feedbacks_router)


# 添加开发接口
app.include_router(open_profile_router)


# 请求验证异常处理器
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    error_msg = "; ".join(
        [f"{'.'.join(map(str, e['loc']))}: {e['msg']}" for e in errors]
    )
    return JSONResponse(
        status_code=200,
        content=ResponseModel.error(
            msg=f"参数错误: {error_msg}", code=200
        ).model_dump(),
    )


# SQLAlchemy/SQLModel 数据库异常处理器
@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    logger.error(f"数据库错误: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=200,
        content=ResponseModel.error(
            msg="数据库操作失败，请稍后重试", code=500
        ).model_dump(),
    )


# 全局异常捕获
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    import traceback

    return JSONResponse(
        status_code=500,
        content=ResponseModel.error(
            msg="服务器内部错误", code=500, data={"trace": traceback.format_exc()}
        ).model_dump(),
    )


@app.exception_handler(NotFoundError)
async def not_found_exception_handler(request: Request, exc: NotFoundError):
    return JSONResponse(
        status_code=404,
        content=ResponseModel.error(
            msg=str(exc) or "资源未找到", code=404
        ).model_dump(),
    )


@app.exception_handler(DBError)
async def db_error_exception_handler(request: Request, exc: DBError):
    return JSONResponse(
        status_code=500,
        content=ResponseModel.error(
            msg=str(exc) or "数据库操作失败", code=500
        ).model_dump(),
    )


@app.exception_handler(ValidationError)
async def validation_error_handler(request: Request, exc: ValidationError):
    return JSONResponse(
        status_code=422,
        content=ResponseModel.error(
            msg=str(exc) or "参数校验失败", code=422
        ).model_dump(),
    )


@app.exception_handler(ConflictError)
async def conflict_error_handler(request: Request, exc: ConflictError):
    return JSONResponse(
        status_code=409,
        content=ResponseModel.error(msg=str(exc) or "资源冲突", code=409).model_dump(),
    )


@app.exception_handler(UnauthorizedError)
async def unauthorized_error_handler(request: Request, exc: UnauthorizedError):
    return JSONResponse(
        status_code=401,
        content=ResponseModel.error(msg=str(exc) or "未授权", code=401).model_dump(),
    )


@app.exception_handler(ServiceUnavailableError)
async def service_unavailable_error_handler(
    request: Request, exc: ServiceUnavailableError
):
    return JSONResponse(
        status_code=503,
        content=ResponseModel.error(
            msg=str(exc) or "服务不可用", code=503
        ).model_dump(),
    )


@app.exception_handler(RateLimitExceededError)
async def rate_limit_error_handler(request: Request, exc: RateLimitExceededError):
    return JSONResponse(
        status_code=429,
        content=ResponseModel.error(
            msg=str(exc) or "请求过于频繁", code=429
        ).model_dump(),
    )


@app.exception_handler(TimeoutError)
async def timeout_error_handler(request: Request, exc: TimeoutError):
    return JSONResponse(
        status_code=504,
        content=ResponseModel.error(msg=str(exc) or "操作超时", code=504).model_dump(),
    )


@app.exception_handler(BusinessLogicError)
async def business_logic_error_handler(request: Request, exc: BusinessLogicError):
    return JSONResponse(
        status_code=400,
        content=ResponseModel.error(
            msg=str(exc) or "业务逻辑错误", code=400
        ).model_dump(),
    )


if __name__ == "__main__":
    import uvicorn

    print("Server Name:", settings.SERVER_NAME)
    uvicorn.run(
        "__main__:app",
        host=settings.SERVER_HOST,
        port=settings.SERVER_PORT,
        log_level="debug",
        # reload=True,
        workers=1,
    )
else:
    print("SageFuse-extra-server started.")
    print("Server URL:", settings.SERVER_HOST)
    print("Server Port:", settings.SERVER_PORT)
    print("Server Name:", settings.SERVER_NAME)
