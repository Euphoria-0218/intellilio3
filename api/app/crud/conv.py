from typing import List, Optional, Dict, Any
from sqlmodel import Session, select
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from app.models.models import App, Conversation, UserApp
from app.utils.file import generate_static_icon_url, get_userapp_icon_url
import logging
from datetime import datetime
from app.schemas.error import InputValidationError, NotFoundError, DBError

logger = logging.getLogger(__name__)


class ConvManager:
    # 有效的app类型
    VALID_APP_TYPES = {"local", "user"}

    @staticmethod
    def validate_app_type(app_type: str) -> bool:
        """验证app_type是否有效"""
        return app_type in ConvManager.VALID_APP_TYPES

    @staticmethod
    def get_conv_by_id(session: Session, conv_id: str, user_id: str) -> dict:
        try:
            from sqlalchemy import and_, case
            from sqlalchemy.orm import aliased

            # 创建表别名
            local_app = aliased(App)
            user_app = aliased(UserApp)

            # 使用复杂查询一次性获取所有数据，只返回有效app对应的会话
            statement = (
                select(
                    Conversation,
                    case(
                        (Conversation.app_type == "local", local_app.icon),
                        (Conversation.app_type == "user", user_app.icon),
                        else_="",
                    ).label("app_icon"),
                    case(
                        (Conversation.app_type == "local", local_app.mode),
                        (Conversation.app_type == "user", user_app.mode),
                        else_="",
                    ).label("app_mode"),
                )
                .join(
                    local_app,
                    and_(
                        Conversation.app_id == local_app.id,
                        Conversation.app_type == "local",
                    ),
                    isouter=True,
                )
                .join(
                    user_app,
                    and_(
                        Conversation.app_id == user_app.id,
                        Conversation.app_type == "user",
                    ),
                    isouter=True,
                )
                .where(
                    Conversation.id == conv_id,
                    Conversation.user_id == user_id,
                    # 确保对应的app存在
                    case(
                        (Conversation.app_type == "local", local_app.id.isnot(None)),
                        (Conversation.app_type == "user", user_app.id.isnot(None)),
                        else_=False,
                    ),
                )
            )

            result = session.exec(statement).first()
            if not result:
                logger.info(f"Conversation not found with ID: {conv_id}")
                raise NotFoundError("会话未找到")

            conversation, icon, mode = result

            # 根据app_type生成对应的图标URL
            if conversation.app_type == "local" and icon:
                icon_url = generate_static_icon_url(icon)
            elif conversation.app_type == "user" and icon:
                icon_url = get_userapp_icon_url(icon)
            else:
                icon_url = ""

            return {
                **conversation.model_dump(),
                "app_icon": icon_url,
                "app_mode": mode or "",
            }
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_conv_by_id error: {e}")
            raise DBError(f"获取会话失败: {e}")

    @staticmethod
    def get_conversations_by_user_id(
        session: Session, user_id: str, limit: int = 100
    ) -> List[Dict[str, Any]] | None:
        """
        Get all conversations for a user with app icons

        Args:
            session: SQLModel session
            user_id: User ID to filter conversations
            limit: Maximum number of conversations to return

        Returns:
            List of conversation dictionaries with signed app icon URLs

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            from sqlalchemy import and_, case
            from sqlalchemy.orm import aliased

            # 创建表别名
            local_app = aliased(App)
            user_app = aliased(UserApp)

            # 使用复杂查询一次性获取所有数据，只返回有效app对应的会话
            statement = (
                select(
                    Conversation,
                    case(
                        (Conversation.app_type == "local", local_app.icon),
                        (Conversation.app_type == "user", user_app.icon),
                        else_="",
                    ).label("app_icon"),
                    case(
                        (Conversation.app_type == "local", local_app.mode),
                        (Conversation.app_type == "user", user_app.mode),
                        else_="",
                    ).label("app_mode"),
                )
                .join(
                    local_app,
                    and_(
                        Conversation.app_id == local_app.id,
                        Conversation.app_type == "local",
                    ),
                    isouter=True,
                )
                .join(
                    user_app,
                    and_(
                        Conversation.app_id == user_app.id,
                        Conversation.app_type == "user",
                    ),
                    isouter=True,
                )
                .where(
                    Conversation.user_id == user_id,
                    # 确保对应的app存在
                    case(
                        (Conversation.app_type == "local", local_app.id.isnot(None)),
                        (Conversation.app_type == "user", user_app.id.isnot(None)),
                        else_=False,
                    ),
                )
                .order_by(Conversation.updated_at.desc())
                .limit(limit)
            )

            results = session.exec(statement).all()

            result = []
            for conv, icon, mode in results:
                if conv.app_type == "local" and icon:
                    icon_url = generate_static_icon_url(icon)
                elif conv.app_type == "user" and icon:
                    icon_url = get_userapp_icon_url(icon)
                else:
                    icon_url = ""

                result.append(
                    {**conv.model_dump(), "app_icon": icon_url, "app_mode": mode or ""}
                )
            if not result:
                logger.warning(f"No conversations found for user ID: {user_id}")
                raise NotFoundError("没有找到会话")
            return result
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_conversations_by_user_id error: {e}")
            raise DBError(f"获取会话列表失败: {e}")

    @staticmethod
    def create_conv(
        session: Session,
        app_id: str,
        conv_id: str,
        user_id: str,
        name: str,
        app_type: str = "local",  # 默认为系统应用
    ) -> Conversation | None:
        """
        Create a new conversation

        Args:
            session: SQLModel session
            app_id: Associated app ID
            conv_id: New conversation ID
            user_id: User ID who owns the conversation
            name: Initial conversation name
            app_type: App type ("local" for system apps, "user" for user apps)

        Returns:
            The newly created Conversation object

        Raises:
            DatabaseError: If database operation fails
            ConflictError: If conversation already exists
        """
        try:
            # 验证app_type
            if not ConvManager.validate_app_type(app_type):
                raise InputValidationError(
                    f"无效的app_type: {app_type}。只支持: {', '.join(ConvManager.VALID_APP_TYPES)}"
                )

            # 验证对应的app是否存在
            if app_type == "local":
                app_exists = session.exec(select(App).where(App.id == app_id)).first()
                if not app_exists:
                    raise NotFoundError(f"系统应用不存在: {app_id}")
            elif app_type == "user":
                app_exists = session.exec(
                    select(UserApp).where(UserApp.id == app_id)
                ).first()
                if not app_exists:
                    raise NotFoundError(f"用户应用不存在: {app_id}")

            new_conv = Conversation(
                id=conv_id, app_id=app_id, user_id=user_id, name=name, app_type=app_type
            )
            session.add(new_conv)
            session.commit()
            session.refresh(new_conv)
            return new_conv
        except InputValidationError as e:
            session.rollback()
            raise e
        except NotFoundError as e:
            session.rollback()
            raise e
        except Exception as e:
            session.rollback()
            raise DBError(f"创建会话失败: {e}")

    @staticmethod
    def delete_conv(session: Session, conv_id: str) -> bool | None:
        """
        Delete a conversation by ID

        Args:
            session: SQLModel session
            conv_id: Conversation ID to delete

        Returns:
            True if deleted, False if not found

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            conv = session.exec(
                select(Conversation).where(Conversation.id == conv_id)
            ).first()
            if not conv:
                raise NotFoundError("Conversation not found")

            session.delete(conv)
            session.commit()
            return True
        except NotFoundError as e:
            session.rollback()
            logger.error(f"delete_conv error: {e}")
            raise e
        except Exception as e:
            session.rollback()
            logger.error(f"delete_conv error: {e}")
            raise DBError(f"删除会话失败: {e}")

    @staticmethod
    def update_conv_time(
        session: Session, conv_id: str, new_time: datetime
    ) -> datetime | None:
        """
        Update conversation's updated_at timestamp

        Args:
            session: SQLModel session
            conv_id: Conversation ID to update
            new_time: New timestamp value

        Returns:
            The updated timestamp if successful, None if conversation not found

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            conv = session.exec(
                select(Conversation).where(Conversation.id == conv_id)
            ).first()
            if not conv:
                return None

            conv.updated_at = new_time
            session.add(conv)
            session.commit()
            session.refresh(conv)
            return conv.updated_at
        except Exception as e:
            session.rollback()
            logger.error(f"update_conv_time error: {e}")
            raise DBError(f"更新会话时间失败: {e}")

    @staticmethod
    def pint_conversation(session: Session, conv_id: str) -> bool | None:
        try:
            conv = session.exec(
                select(Conversation).where(Conversation.id == conv_id)
            ).first()
            if conv is None:
                return None

            conv.pinned = not conv.pinned

            session.add(conv)
            session.commit()
            return conv.pinned
        except Exception as e:
            session.rollback()
            logger.error(f"pint_conversation error: {e}")
            raise DBError(f"置顶会话失败: {e}")

    @staticmethod
    def update_conv_name(session: Session, conv_id: str, new_name: str) -> str | None:
        """
        Update conversation name

        Args:
            session: SQLModel session
            conv_id: Conversation ID to update
            new_name: New conversation name

        Returns:
            The updated name if successful, None if conversation not found

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            conv = session.get(Conversation, conv_id)
            if not conv:
                return None

            conv.name = new_name
            session.add(conv)
            session.commit()
            session.refresh(conv)
            return conv.name
        except Exception as e:
            session.rollback()
            logger.error(f"update_conv_name error: {e}")
            raise DBError(f"更新会话名称失败: {e}")

    @staticmethod
    def get_user_recent_apps(
        session: Session, user_id: str, days: int = 3, limit: int = 3
    ) -> List[Dict[str, Any]]:
        """
        获取用户最近几天使用的app信息

        Args:
            session: SQLModel session
            user_id: 用户ID
            days: 最近天数，默认3天
            limit: 返回app数量限制，默认3个

        Returns:
            包含app信息的字典列表，每个字典包含id、type、icon等信息

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            from sqlalchemy import and_, case, distinct, func
            from sqlalchemy.orm import aliased
            from datetime import datetime, timedelta
            from app.utils.time import utc_now_datetime

            # 计算时间范围
            cutoff_time = utc_now_datetime() - timedelta(days=days)

            # 创建表别名
            local_app = aliased(App)
            user_app = aliased(UserApp)

            # 构建查询：获取最近使用的app，按最后使用时间排序，去重，只返回有效app对应的会话
            statement = (
                select(
                    Conversation.app_id,
                    Conversation.app_type,
                    func.max(Conversation.updated_at).label("last_used"),
                    case(
                        (Conversation.app_type == "local", local_app.icon),
                        (Conversation.app_type == "user", user_app.icon),
                        else_="",
                    ).label("app_icon"),
                    case(
                        (Conversation.app_type == "local", local_app.name),
                        (Conversation.app_type == "user", user_app.name),
                        else_="",
                    ).label("app_name"),
                    case(
                        (Conversation.app_type == "local", local_app.mode),
                        (Conversation.app_type == "user", user_app.mode),
                        else_="",
                    ).label("app_mode"),
                )
                .join(
                    local_app,
                    and_(
                        Conversation.app_id == local_app.id,
                        Conversation.app_type == "local",
                    ),
                    isouter=True,
                )
                .join(
                    user_app,
                    and_(
                        Conversation.app_id == user_app.id,
                        Conversation.app_type == "user",
                    ),
                    isouter=True,
                )
                .where(
                    Conversation.user_id == user_id,
                    Conversation.updated_at >= cutoff_time,
                    # 确保对应的app存在
                    case(
                        (Conversation.app_type == "local", local_app.id.isnot(None)),
                        (Conversation.app_type == "user", user_app.id.isnot(None)),
                        else_=False,
                    ),
                )
                .group_by(
                    Conversation.app_id,
                    Conversation.app_type,
                    local_app.icon,
                    local_app.name,
                    local_app.mode,
                    user_app.icon,
                    user_app.name,
                    user_app.mode,
                )
                .order_by(func.max(Conversation.updated_at).desc())
                .limit(limit)
            )

            results = session.exec(statement).all()

            # 处理结果
            recent_apps = []
            for app_id, app_type, last_used, icon, name, mode in results:
                # 生成图标URL
                if app_type == "local" and icon:
                    icon_url = generate_static_icon_url(icon)
                elif app_type == "user" and icon:
                    icon_url = get_userapp_icon_url(icon)
                else:
                    icon_url = ""

                recent_apps.append(
                    {
                        "id": str(app_id),
                        "type": app_type,
                        "name": name or "",
                        "icon": icon_url,
                        "mode": mode or "",
                        "last_used": last_used.isoformat() if last_used else None,
                    }
                )
            if not recent_apps:
                logger.warning(f"No recent apps found for user ID: {user_id}")
                raise NotFoundError("没有找到最近使用的应用")
            return recent_apps
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_user_recent_apps error: {e}")
            raise DBError(f"获取用户最近使用的app失败: {e}")

    @staticmethod
    def get_pinned_conversations_by_user_id(
        session: Session, user_id: str, limit: int = 50
    ) -> List[Dict[str, Any]]:
        """
        获取用户的所有置顶会话

        Args:
            session: SQLModel session
            user_id: 用户ID
            limit: 最大返回数量限制，默认50个

        Returns:
            置顶会话列表，包含会话信息和应用图标

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            from sqlalchemy import and_, case
            from sqlalchemy.orm import aliased

            # 创建表别名
            local_app = aliased(App)
            user_app = aliased(UserApp)

            # 构建查询：获取置顶会话，只返回有效app对应的会话
            statement = (
                select(
                    Conversation,
                    case(
                        (Conversation.app_type == "local", local_app.icon),
                        (Conversation.app_type == "user", user_app.icon),
                        else_="",
                    ).label("app_icon"),
                    case(
                        (Conversation.app_type == "local", local_app.name),
                        (Conversation.app_type == "user", user_app.name),
                        else_="",
                    ).label("app_name"),
                    case(
                        (Conversation.app_type == "local", local_app.mode),
                        (Conversation.app_type == "user", user_app.mode),
                        else_="",
                    ).label("app_mode"),
                )
                .join(
                    local_app,
                    and_(
                        Conversation.app_id == local_app.id,
                        Conversation.app_type == "local",
                    ),
                    isouter=True,
                )
                .join(
                    user_app,
                    and_(
                        Conversation.app_id == user_app.id,
                        Conversation.app_type == "user",
                    ),
                    isouter=True,
                )
                .where(
                    Conversation.user_id == user_id,
                    Conversation.pinned == True,  # 只获取置顶的会话
                    # 确保对应的app存在
                    case(
                        (Conversation.app_type == "local", local_app.id.isnot(None)),
                        (Conversation.app_type == "user", user_app.id.isnot(None)),
                        else_=False,
                    ),
                )
                .order_by(Conversation.updated_at.desc())  # 按更新时间降序排列
                .limit(limit)
            )

            results = session.exec(statement).all()

            # 处理结果
            pinned_conversations = []
            for conv, icon, app_name, mode in results:
                # 生成图标URL
                if conv.app_type == "local" and icon:
                    icon_url = generate_static_icon_url(icon)
                elif conv.app_type == "user" and icon:
                    icon_url = get_userapp_icon_url(icon)
                else:
                    icon_url = ""

                conversation_data = conv.model_dump()
                conversation_data.update(
                    {
                        "app_icon": icon_url,
                        "app_name": app_name or "",
                        "app_mode": mode or "",
                    }
                )

                pinned_conversations.append(conversation_data)
            if not pinned_conversations:
                logger.warning(f"No pinned conversations found for user ID: {user_id}")
                raise NotFoundError("没有找到置顶会话")
            return pinned_conversations
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_pinned_conversations_by_user_id error: {e}")
            raise DBError(f"获取置顶会话失败: {e}")
