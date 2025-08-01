from fastapi import APIRouter, Depends, Query, Request, HTTPException
from app.core.email.email import (
    generate_new_account_email,
    generate_auth_token,
    generate_reset_password_email,
    send_email,
    verify_auth_token,
)
from app.db import SessionDep
from app.schemas.auth import (
    UserLogin,
    UserQuickResetPassword,
    UserRegister,
    UserResetPassword,
)
from app.schemas.profile import UserInfo, UserProfileSchemas
from app.core.auth.cas_auth import verify_cas_ticket
from app.core.auth.token import (
    UserPayloadDep,
    create_access_token,
    create_refresh_token,
    verify_refresh_token,
)

from app.crud.profile import ProfileManager
from app.crud.user import UserManager
from app.models.models import User, UserRole, UserStatus
import logging
from app.utils.ip import get_client_ip
from app.core.limiter import limiter
from app.core.config import settings
from app.utils.time import utc_now_datetime
from app.utils.role import set_role_by_identity_id
from sqlalchemy.exc import SQLAlchemyError
from app.schemas.error import (
    NotFoundError,
    DBError,
    UnauthorizedError,
    ConflictError,
    InputValidationError,
    ValidationError,
    BusinessLogicError,
)
from app.schemas.response import (
    ResponseModel,
    NotFoundErrorModel,
    DBErrorModel,
    UnauthorizedErrorModel,
    ErrorResponseModel,
    ValidationErrorModel,
    BusinessErrorModel,
)


logger = logging.getLogger(__name__)


auth_router = APIRouter()


# 南京师范大学cas登录认证接口
@auth_router.get("/cas/login")
@limiter.limit("5/minute")
async def get(
    request: Request,
    session: SessionDep,
    ticket: str = Query(None),
):
    try:
        if not ticket:
            raise UnauthorizedError("请提供ticket参数")

        user_cas_id, user_name = verify_cas_ticket(ticket)

        if user_cas_id and user_name:
            # 验证成功，获取用户信息
            current_user_ip = get_client_ip(request)
            login_time = utc_now_datetime()

            user = UserManager.get_user_by_cas_id(session, user_cas_id)

            if user is None:
                # 如果用户不存在，创建新用户
                user = UserManager.create_cas_user(
                    session=session,
                    cas_id=user_cas_id,
                    name=user_name,
                    role=set_role_by_identity_id(user_cas_id),
                )

                # 创建用户详细信息
                default_user_info = UserInfo(
                    description=None, grade=None, major=None, college=None
                )

                user_profile = UserProfileSchemas(
                    user_id=str(user.id),
                    user_info=default_user_info,
                    personalized_info="",
                )

                ProfileManager.create_profile(session, user_profile)

            # 更新用户登录信息
            UserManager.update_user_last_login(
                session, user.id, login_time, current_user_ip
            )

            if user.is_banned:
                return ResponseModel.error(msg="User is banned", code=401).model_dump()

            # user: User
            jwt_data = {
                "id": str(user.id),
                "name": user.name,
                "role": user.role,
                "status": user.status,
                "client_type": "web",
                "ip": current_user_ip,
            }

            # 创建 JWT 访问令牌
            access_token = create_access_token(jwt_data)
            refresh_token = create_refresh_token(jwt_data)

            return ResponseModel.success(
                data={
                    "access_token": access_token,
                    "refresh_token": refresh_token,
                    "token_type": "bearer",
                },
                msg="CAS validation successful",
            ).model_dump()
        else:
            return ResponseModel.error(msg="Invalid credentials", code=401).model_dump()
    except UnauthorizedError as e:
        # 处理未授权错误
        logger.warning("CAS validation error: %s", e)
        return UnauthorizedErrorModel(msg=str(e))
    except SQLAlchemyError as e:
        session.rollback()
        logger.error("Database error: %s", e)
        return DBErrorModel(msg="Database error")

    except Exception as e:
        # 处理请求过程中出现的错误
        logger.error("CAS validation error: %s", e)
        return ResponseModel.error(code=500, msg="CAS validation error")


@auth_router.post("/local/login")
@limiter.limit("10/minute")
async def local_Login(request: Request, user: UserLogin, session: SessionDep):
    try:
        if user.client_type != "web":
            raise InputValidationError("Invalid client type")
        client_ip = get_client_ip(request)
        user_data = UserManager.local_login(session, user, client_ip)
        if user_data.status == UserStatus.BANNED:
            raise UnauthorizedError("用户被封禁")
        elif user_data.status == UserStatus.PENNING:
            raise UnauthorizedError("账户未激活")
        jwt_data = {
            "id": str(user_data.id),
            "name": user_data.name,
            "role": user_data.role,
            "status": user_data.status,
            "client_type": user.client_type,
            "ip": client_ip,
        }
        access_token = create_access_token(jwt_data)
        refresh_token = create_refresh_token(jwt_data)
        return ResponseModel.success(
            data={
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
            },
            msg="Local login successful",
        ).model_dump()
    except InputValidationError as e:
        logger.warning(str(e))
        return ErrorResponseModel(msg=str(e))
    except UnauthorizedError as e:
        logger.warning(str(e))
        return UnauthorizedErrorModel(msg=str(e))
    except NotFoundError as e:
        # 对于登录失败，统一返回相同的错误信息，避免暴露具体原因
        logger.warning(f"登录失败: {str(e)}")
        return UnauthorizedErrorModel(msg="用户名或密码错误")
    except DBError as e:
        logger.error(str(e))
        return DBErrorModel(msg="登录失败，请稍后重试")
    except Exception as e:
        logger.error(f"登录异常: {str(e)}")
        return ResponseModel.error(msg="登录失败，请稍后重试", code=500)


@auth_router.post("/local/register")
@limiter.limit("45/minute")
async def register(
    request: Request,
    userRegisterInfo: UserRegister,
    session: SessionDep,
):
    try:
        if userRegisterInfo.invitation_code != "nnuai2025":
            raise InputValidationError("Invalid client type")

        
        db_user = UserManager.get_user_by_email(session, userRegisterInfo.email)
        if db_user:
            raise ConflictError("邮箱已注册")

        if settings.SERVER_EMAIL_ENABLED:
            user = User.create_local_user(
                email=userRegisterInfo.email,
                name=userRegisterInfo.name,
                password=userRegisterInfo.password,
                role=UserRole.NORMAL,
                status=UserStatus.PENNING,
            )

        else:
            user = User.create_local_user(
                email=userRegisterInfo.email,
                name=userRegisterInfo.name,
                password=userRegisterInfo.password,
                role=UserRole.NORMAL,
                status=UserStatus.ACTIVATE,
            )
        
        #校验密码
        userRegisterInfo.password_complexity()

        default_user_info = UserInfo(
            description=None, grade=None, major=None, college=None
        )

        user_profile = UserProfileSchemas(
            user_id=str(user.id), user_info=default_user_info, personalized_info=""
        )

        if not ProfileManager.create_profile(session, user_profile):
            raise HTTPException(status_code=500, detail="Failed to create profile")

        session.add(user)
        session.commit()

        if settings.SERVER_EMAIL_ENABLED and settings.SERVER_EMAIL_ENABLED:
            email_token = generate_auth_token(user.email)
            email_data = generate_new_account_email(user.email, user.name, email_token)
            send_email(
                email_to=user.email,
                subject=email_data.subject,
                html_content=email_data.html_content,
            )
            return ResponseModel.success(
                msg="注册成功，请在邮箱中激活账号"
            ).model_dump()
        return ResponseModel.success(msg="注册成功").model_dump()
    except ConflictError as e:
        session.rollback()
        logger.warning(f"注册失败: {str(e)}")
        return ErrorResponseModel(msg=str(e))
    except InputValidationError as e:
        session.rollback()
        logger.warning(f"注册失败: {str(e)}")
        return ErrorResponseModel(msg=str(e))
    except ValidationError as e:
        session.rollback()
        logger.warning(f"注册失败: {str(e)}")
        return ErrorResponseModel(msg=str(e))
    except Exception as e:
        session.rollback()
        logger.error(f"注册失败: {str(e)}")
        user = UserManager.get_user_by_email(
            session, userRegisterInfo.email
        )  # 出现错误时防止注册信息已经创建无法重新注册
        if user:
            UserManager.delete_user(session, user.id)
        return ResponseModel.error(msg="注册失败，请稍后重试", code=500)


@auth_router.post("/local/reset-password")
@limiter.limit("2/minute")
async def reset_password(
    request: Request, reset_info: UserResetPassword, session: SessionDep
):
    try:
        user = UserManager.get_user_by_email(session, reset_info.email)
        if not user:
            raise NotFoundError("用户不存在")

        if user.verify_local_user_password(reset_info.password):
            raise BusinessLogicError("新密码不能与旧密码相同")

        if settings.SERVER_EMAIL_ENABLED and settings.SERVER_EMAIL_ENABLED:
            if not UserManager.reset_user_password(
                session, user.id, reset_info.password
            ):
                raise HTTPException(status_code=500, detail="重置密码失败")

            if not UserManager.update_user_status(session, user.id, UserStatus.PENNING):
                raise HTTPException(status_code=500, detail="重置密码失败")

            email_token = generate_auth_token(user.email)
            email_data = generate_reset_password_email(
                email_to=user.email, email=user.email, token=email_token
            )
            send_email(
                email_to=user.email,
                subject=email_data.subject,
                html_content=email_data.html_content,
            )

            return ResponseModel.success(msg="重置成功，请在邮箱中确认").model_dump()

        if UserManager.reset_user_password(session, user.id, reset_info.password):
            return ResponseModel.success(msg="重置成功").model_dump()
        else:
            raise HTTPException(status_code=400, detail="重置失败")
    except NotFoundError as e:
        logger.error(str(e))
        return NotFoundErrorModel(msg=str(e))
    except BusinessLogicError as e:
        logger.error(str(e))
        return BusinessErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(code=500, msg="重置失败")


@auth_router.post("/local/quick-reset-password")
@limiter.limit("2/minute")
async def quick_reset_password(
    request: Request,
    reset_info: UserQuickResetPassword,
    session: SessionDep,
    payload: UserPayloadDep,
):
    try:
        user = UserManager.get_user_by_id(session, payload["id"])
        if not user:
            raise NotFoundError("用户不存在")

        if not user.verify_local_user_password(reset_info.old_password):
            # 避免暴露密码错误的具体信息
            raise ValidationError("原密码错误")

        if UserManager.reset_user_password(session, user.id, reset_info.new_password):
            return ResponseModel.success(msg="重置成功")
        else:
            raise HTTPException(status_code=400, detail="重置失败")
    except NotFoundError as e:
        logger.error(str(e))
        return NotFoundErrorModel(msg=str(e))
    except ValidationError as e:
        logger.error(str(e))
        return ValidationErrorModel(msg=str(e))
    except Exception as e:
        logger.error(str(e))
        return ResponseModel.error(code=500, msg="重置失败")


@auth_router.post("/auth/verify")
@limiter.limit("2/minute")
async def reset_password_by_token(request: Request, token: str, session: SessionDep):
    """
    验证激活账户以及重置密码的token
    """
    try:
        email = verify_auth_token(token)
        if not email:
            raise UnauthorizedError("无效的token")

        user = UserManager.get_user_by_email(session, email)

        if not user:
            raise NotFoundError("用户不存在")

        if UserManager.update_user_status(session, user.id, UserStatus.ACTIVATE):
            return ResponseModel.success(msg="用户状态已更新为激活").model_dump()
    except UnauthorizedError as e:
        logger.error(f"验证失败: {str(e)}")
        return UnauthorizedErrorModel(msg=str(e))
    except NotFoundError as e:
        logger.error(f"验证失败: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except Exception as e:
        return ResponseModel.error(code=500, msg=f"验证失败: {str(e)}").model_dump()


@auth_router.get("/token/verify")
async def verify_access_token_route(request: Request, payload: UserPayloadDep):
    """
    验证 JWT 令牌
    """
    return ResponseModel.success(
        data="Access granted", msg="Access granted"
    ).model_dump()


@auth_router.get("/token/refresh")
@limiter.limit("5/day")
async def refresh_token_route(
    request: Request,
    session: SessionDep,
    payload: dict = Depends(verify_refresh_token),
):
    """
    利用 refresh_token 刷新 access_token 令牌
    """
    try:
        user = UserManager.get_user_by_id(session, payload["id"])
        if not user:
            raise NotFoundError("Access denied")

        if user.is_banned:
            raise UnauthorizedError("User is banned")

        new_access_token = create_access_token(data=payload)

        return ResponseModel.success(
            data={
                "access_token": new_access_token,
                "token_type": "bearer",
            },
            msg="Token refreshed successfully",
        ).model_dump()
    except NotFoundError as e:
        logger.error(f"Token refresh error: {str(e)}")
        return NotFoundErrorModel(msg=str(e))
    except UnauthorizedError as e:
        logger.error(f"Token refresh error: {str(e)}")
        return UnauthorizedErrorModel(msg=str(e))
    except Exception as e:
        logger.error(f"Token refresh error: {str(e)}")
        return ResponseModel.error(code=500, msg="Token refresh failed")
