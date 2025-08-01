from sqlmodel import Session, select
from sqlalchemy.exc import SQLAlchemyError
from app.core.auth.password import hashed_password_with_salt
from app.models.models import AuthType, User, UserStatus  # 确保 User 继承自 SQLModel
import logging
from app.schemas.auth import UserLogin
from app.utils.file import get_userapp_icon_url
from app.utils.time import utc_now_datetime
from app.schemas.error import NotFoundError, DBError

logger = logging.getLogger(__name__)


class UserManager:
    @staticmethod
    def local_login(session: Session, user: UserLogin, ip: str) -> User:
        try:
            local_user = session.exec(
                select(User).where(User.email == user.email)
            ).first()
            if local_user and local_user.verify_local_user_password(user.password):
                local_user.last_login_at = utc_now_datetime()
                local_user.last_login_ip = ip
                session.add(local_user)
                session.commit()
                return local_user
            else:
                # 统一返回相同的错误信息，避免暴露具体原因
                raise NotFoundError("用户名或密码错误")
        except Exception as e:
            session.rollback()
            logger.error(f"local_login error: {e}")
            # 对于任何异常，都返回统一的错误信息
            raise NotFoundError("用户名或密码错误")

    @staticmethod
    def create_local_user(
        session: Session, email: str, name: str, password: str, role: str, status: str
    ) -> User | None:
        """
        根据账号密码创建用户
        仅做创建，不对内容进行审查
        """
        new_user = User.create_local_user(
            email=email, name=name, password=password, role=role, status=status
        )
        session.add(new_user)
        session.commit()
        return new_user

    @staticmethod
    def create_cas_user(
        session: Session, cas_id: str, name: str, role: str
    ) -> User | None:
        """
        根据cassid创建用户
        """
        new_user = User.create_cas_user(cas_id=cas_id, name=name, role=role)
        session.add(new_user)
        session.commit()
        return new_user

    @staticmethod
    def get_user_by_email(session: Session, email: str) -> User | None:
        return session.exec(select(User).where(User.email == email)).first()

    @staticmethod
    def get_user_by_cas_id(session: Session, cas_id: str) -> User | None:
        return session.exec(select(User).where(User.cas_id == cas_id)).first()

    @staticmethod
    def get_user_by_id(session: Session, id: str) -> User | None:
        return session.exec(select(User).where(User.id == id)).first()

    @staticmethod
    def upate_user_name(session: Session, user_id: str, new_name: str) -> User | None:
        user = session.exec(select(User).where(User.id == user_id)).first()
        if user:
            user.name = new_name
            session.add(user)
            session.commit()
            session.refresh(user)
            return user
        return None

    @staticmethod
    def update_user_status(
        session: Session, user_id: str, new_status: UserStatus
    ) -> User | None:
        user = session.exec(select(User).where(User.id == user_id)).first()
        if user:
            user.status = new_status
            session.add(user)
            session.commit()
            session.refresh(user)
            return user
        return None

    @staticmethod
    def reset_user_password(
        session: Session, user_id: str, new_password: str
    ) -> User | None:
        user = session.exec(select(User).where(User.id == user_id)).first()
        if user:
            user.password = hashed_password_with_salt(new_password)
            session.add(user)
            session.commit()
            session.refresh(user)
            return user
        return None

    @staticmethod
    def update_user_last_login(
        session: Session, user_id: str, last_login_at, last_login_ip
    ) -> User | None:
        user = session.exec(select(User).where(User.id == user_id)).first()
        if user:
            user.last_login_at = last_login_at
            user.last_login_ip = last_login_ip
            session.add(user)
            session.commit()
            session.refresh(user)
            return user
        return None

    @staticmethod
    def delete_user(session: Session, user_id: str) -> bool:
        user = session.exec(select(User).where(User.id == user_id)).first()
        if user:
            session.delete(user)
            session.commit()
            return True
        return False

    @staticmethod
    def get_user_base_info(session: Session, user_id: str) -> User | None:
        try:
            user = session.exec(select(User).where(User.id == user_id)).first()
            if not user:
                raise NotFoundError("用户未找到")
            return {
                "icon": get_userapp_icon_url(user.icon) if user.icon else None,
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "auth_type": user.auth_type,
            }
        except NotFoundError as e:
            logger.error(f"get_user_base_info error: {e}")
            raise e
        except Exception as e:
            logger.error(f"get_user_base_info error: {e}")
            raise DBError(f"获取用户基本信息失败: {e}")

    @staticmethod
    def update_user_icon(session: Session, user_id: str, icon_id: str):
        user = session.exec(select(User).where(User.id == user_id)).first()
        if user:
            user.icon = icon_id
            session.add(user)
            session.commit()
            session.refresh(user)
            return user
        return None

    @staticmethod
    def update_user_base_name(session: Session, user_id: str, name: str):
        try:
            user = session.exec(select(User).where(User.id == user_id)).first()
            if not user:
                raise NotFoundError("用户未找到")
            if user.auth_type != AuthType.LOCAL:
                raise DBError("非本地用户无法修改用户名")

            user.name = name
            session.add(user)
            session.commit()
            session.refresh(user)
            return user
        except NotFoundError as e:
            session.rollback()
            logger.error(f"update_user_base_name error: {e}")
            raise e
        except Exception as e:
            session.rollback()
            logger.error(f"update_user_base_name error: {e}")
            raise DBError(f"更新用户基本信息失败: {e}")
