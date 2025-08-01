from sqlmodel import Session, select, create_engine
from sqlalchemy.exc import SQLAlchemyError
from app.models.models import UserProfile  # 确保 UserProfile 继承自 SQLModel
from app.schemas.profile import UserInfo, UserProfileSchemas
from app.schemas.error import NotFoundError, DBError
import logging

logger = logging.getLogger(__name__)


class ProfileManager:

    @staticmethod
    def create_profile(
        session: Session, userprofile: UserProfileSchemas
    ) -> UserProfile:
        try:
            new_profile = UserProfile(
                user_id=userprofile.user_id,
                user_info=userprofile.user_info.model_dump(),
                personalized_info=userprofile.personalized_info,
            )
            session.add(new_profile)
            session.commit()
            session.refresh(new_profile)
            return new_profile
        except Exception as e:
            session.rollback()
            logger.error(f"create_profile error: {e}")
            raise DBError(f"创建用户档案失败: {e}")

    @staticmethod
    def update_profile(
        session: Session, user_id: str, userprofile: UserProfileSchemas
    ) -> UserProfile | None:
        storage_profile = session.exec(
            select(UserProfile).where(UserProfile.user_id == user_id)
        ).first()
        if storage_profile is None:
            return None

        if userprofile.user_info is not None:
            storage_profile.user_info = {
                **storage_profile.user_info,
                **userprofile.user_info.model_dump(exclude_unset=True),
            }

        session.add(storage_profile)
        session.commit()
        return storage_profile

    @staticmethod
    def update_user_info(
        session: Session, user_id: str, user_info: UserInfo
    ) -> UserProfile | None:
        try:
            storage_profile = session.exec(
                select(UserProfile).where(UserProfile.user_id == user_id)
            ).first()
            if storage_profile is None:
                raise NotFoundError("用户信息未找到")

            storage_profile.user_info = {
                **storage_profile.user_info,
                **user_info.model_dump(exclude_unset=True),
            }

            session.add(storage_profile)
            session.commit()
            return storage_profile
        except NotFoundError as e:
            session.rollback()
            logger.error(f"update_user_info error: {e}")
            raise e
        except Exception as e:
            session.rollback()
            logger.error(f"update_user_info error: {e}")
            raise DBError(f"更新用户信息失败: {e}")

    @staticmethod
    def update_user_personalized_info(
        session: Session, user_id: str, personalized_info: str
    ) -> UserProfile | None:
        try:
            storage_profile = session.exec(
                select(UserProfile).where(UserProfile.user_id == user_id)
            ).first()
            if storage_profile is None:
                raise NotFoundError("User Profile not found")

            storage_profile.personalized_info = personalized_info

            session.commit()
            session.refresh(storage_profile)
            return storage_profile
        except NotFoundError as e:
            session.rollback()
            logger.error(f"update_user_personalized_info error: {e}")
            raise e
        except Exception as e:
            session.rollback()
            logger.error(f"update_user_personalized_info error: {e}")
            raise DBError(f"更新个性化信息失败: {e}")

    @staticmethod
    def get_one_profile(session: Session, user_id: str):
        res = session.exec(
            select(UserProfile).where(UserProfile.user_id == user_id)
        ).first()
        if res is None:
            raise Exception("User Profile not found")

        # 转换为正确的返回格式
        from app.schemas.profile import OutUserProfileSchemas, UserInfo

        user_info = (
            UserInfo(**res.user_info)
            if isinstance(res.user_info, dict)
            else res.user_info
        )

        return OutUserProfileSchemas(
            user_id=str(res.user_id),
            user_info=user_info,
            personalized_info=res.personalized_info,
        )

    @staticmethod
    def get_one_user_info(session: Session, user_id: str) -> UserInfo:
        try:
            res = session.exec(
                select(UserProfile).where(UserProfile.user_id == user_id)
            ).first()
            if res is None:
                raise NotFoundError("用户信息未找到")

            # 将字典转换为UserInfo对象
            return (
                UserInfo(**res.user_info)
                if isinstance(res.user_info, dict)
                else res.user_info
            )
        except NotFoundError as e:
            logger.error(f"get_one_user_info error: {e}")
            raise e
        except Exception as e:
            logger.error(f"get_one_user_info error: {e}")
            raise DBError(f"获取用户信息失败: {e}")

    @staticmethod
    async def get_one_personalized_info(session: Session, user_id: str) -> str | None:
        try:
            res = session.exec(
                select(UserProfile).where(UserProfile.user_id == user_id)
            ).first()
            if res is None:
                raise NotFoundError("用户信息未找到")
            return res.personalized_info
        except NotFoundError as e:
            logger.error(f"get_one_personalized_info error: {e}")
            raise e
        except Exception as e:
            logger.error(f"get_one_personalized_info error: {e}")
            raise DBError(f"获取个性化信息失败: {e}")
