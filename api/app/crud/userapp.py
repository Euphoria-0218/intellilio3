from sqlmodel import Session, select, func
from app.models.models import UserApp, User
from app.schemas.error import NotFoundError, DBError
import logging
from sqlalchemy import or_
from typing import Dict, Any

logger = logging.getLogger(__name__)


class UserAppManager:
    @staticmethod
    def _get_user_name_by_id(session: Session, user_id: str) -> str:
        """根据用户ID获取用户名"""
        try:
            user = session.exec(select(User).where(User.id == user_id)).first()
            return user.name if user else "未知用户"
        except Exception as e:
            logger.error(f"get_user_name_by_id error: {e}")
            return "未知用户"

    @staticmethod
    def _enrich_userapp_with_author(session: Session, app: UserApp) -> dict:
        """为UserApp添加动态获取的作者名称"""
        try:
            app_data = app.model_dump()
            app_data["author"] = UserAppManager._get_user_name_by_id(
                session, str(app.owner_id)
            )

            # 修复extraInfo字段的类型问题
            if "extraInfo" in app_data and isinstance(app_data["extraInfo"], dict):
                from app.schemas.app import UserAppExtraInfo

                try:
                    app_data["extraInfo"] = UserAppExtraInfo(**app_data["extraInfo"])
                except Exception as e:
                    logger.warning(
                        f"Failed to convert extraInfo to UserAppExtraInfo: {e}"
                    )
                    # 保持原始字典格式作为备选

            return app_data
        except Exception as e:
            logger.error(f"enrich_userapp_with_author error: {e}")
            app_data = app.model_dump()
            app_data["author"] = "未知用户"
            return app_data

    @staticmethod
    def _enrich_userapp_with_author_from_join(app_data: dict, author_name: str) -> dict:
        """从JOIN查询结果中添加作者名称"""
        app_data["author"] = author_name or "未知用户"

        # 修复extraInfo字段的类型问题
        if "extraInfo" in app_data and isinstance(app_data["extraInfo"], dict):
            from app.schemas.app import UserAppExtraInfo

            try:
                app_data["extraInfo"] = UserAppExtraInfo(**app_data["extraInfo"])
            except Exception as e:
                logger.warning(f"Failed to convert extraInfo to UserAppExtraInfo: {e}")
                # 保持原始字典格式作为备选

        return app_data

    @staticmethod
    def create_user_app(session: Session, user_app: UserApp) -> UserApp:
        try:
            session.add(user_app)
            session.commit()
            session.refresh(user_app)
            return user_app
        except Exception as e:
            session.rollback()
            logger.error(f"create_user_app error: {e}")
            raise DBError(f"添加用户App失败: {e}")

    @staticmethod
    def get_user_app_by_id(session: Session, id: str) -> dict:
        try:
            # 使用JOIN查询获取UserApp和作者名称
            result = session.exec(
                select(UserApp, User.name)
                .join(User, UserApp.owner_id == User.id)
                .where(UserApp.id == id)
            ).first()

            if not result:
                raise NotFoundError("用户App未找到")

            app, author_name = result
            app_data = app.model_dump()
            return UserAppManager._enrich_userapp_with_author_from_join(
                app_data, author_name
            )
        except NotFoundError as e:
            logger.error(f"get_user_app_by_id error: {e}")
            raise e
        except Exception as e:
            logger.error(f"get_user_app_by_id error: {e}")
            raise DBError(f"获取用户App失败: {e}")

    @staticmethod
    def get_user_app_raw_by_id(session: Session, id: str) -> UserApp:
        """获取原始UserApp对象，用于内部操作"""
        try:
            app = session.exec(select(UserApp).where(UserApp.id == id)).first()
            if not app:
                raise NotFoundError("用户App未找到")
            return app
        except NotFoundError as e:
            logger.error(f"get_user_app_raw_by_id error: {e}")
            raise e
        except Exception as e:
            logger.error(f"get_user_app_raw_by_id error: {e}")
            raise DBError(f"获取用户App失败: {e}")

    @staticmethod
    def update_user_app(session: Session, id: str, **kwargs) -> dict:
        try:
            app = UserAppManager.get_user_app_raw_by_id(session, id)
            for k, v in kwargs.items():
                if hasattr(app, k):
                    setattr(app, k, v)
            session.add(app)
            session.commit()
            session.refresh(app)
            return UserAppManager._enrich_userapp_with_author(session, app)
        except Exception as e:
            session.rollback()
            logger.error(f"update_user_app error: {e}")
            raise DBError(f"更新用户App失败: {e}")

    @staticmethod
    def delete_user_app(session: Session, id: str) -> bool:
        try:
            app = UserAppManager.get_user_app_raw_by_id(session, id)
            session.delete(app)
            session.commit()
            return True
        except Exception as e:
            session.rollback()
            logger.error(f"delete_user_app error: {e}")
            raise DBError(f"删除用户App失败: {e}")

    @staticmethod
    def list_user_apps(
        session: Session, owner_id: str, limit: int = 20, offset: int = 0
    ) -> Dict[str, Any]:
        try:
            # 使用JOIN查询获取总记录数
            total_count = session.exec(
                select(func.count())
                .select_from(UserApp)
                .join(User, UserApp.owner_id == User.id)
                .where(UserApp.owner_id == owner_id)
            ).one()
            if total_count == 0:
                raise NotFoundError("没有找到任何用户App")
            # 使用JOIN查询获取分页数据和作者名称
            results = session.exec(
                select(UserApp, User.name)
                .join(User, UserApp.owner_id == User.id)
                .where(UserApp.owner_id == owner_id)
                .offset(offset)
                .limit(limit)
            ).all()

            # 处理结果
            enriched_apps = []
            for app, author_name in results:
                app_data = app.model_dump()
                enriched_apps.append(
                    UserAppManager._enrich_userapp_with_author_from_join(
                        app_data, author_name
                    )
                )

            # 计算总页数
            total_pagess = max(1, (total_count + limit - 1) // limit)

            return {
                "apps": enriched_apps,
                "total_pages": total_pagess,
                "total_count": total_count,
            }
        except NotFoundError as e:
            logger.error(f"list_user_apps error: {e}")
            raise e
        except Exception as e:
            logger.error(f"list_user_apps error: {e}")
            raise DBError(f"查询用户App列表失败: {e}")

    @staticmethod
    def list_public_apps(
        session: Session, limit: int = 20, offset: int = 0
    ) -> Dict[str, Any]:
        try:
            # 使用JOIN查询获取总记录数
            total_count = session.exec(
                select(func.count())
                .select_from(UserApp)
                .join(User, UserApp.owner_id == User.id)
                .where(UserApp.is_public == True)
            ).one()
            if total_count == 0:
                raise NotFoundError("没有找到任何公开用户App")
            # 使用JOIN查询获取分页数据和作者名称
            results = session.exec(
                select(UserApp, User.name)
                .join(User, UserApp.owner_id == User.id)
                .where(UserApp.is_public == True)
                .offset(offset)
                .limit(limit)
            ).all()

            # 处理结果
            enriched_apps = []
            for app, author_name in results:
                app_data = app.model_dump()
                enriched_apps.append(
                    UserAppManager._enrich_userapp_with_author_from_join(
                        app_data, author_name
                    )
                )

            # 计算总页数
            total_pagess = max(1, (total_count + limit - 1) // limit)

            return {
                "apps": enriched_apps,
                "total_pages": total_pagess,
                "total_count": total_count,
            }
        except NotFoundError as e:
            logger.error(f"list_public_apps error: {e}")
            raise e
        except Exception as e:
            logger.error(f"list_public_apps error: {e}")
            raise DBError(f"查询公开App列表失败: {e}")

    @staticmethod
    def search_user_apps(
        session: Session, query: str = "", limit: int = 10, offset: int = 0
    ) -> Dict[str, Any]:
        try:
            # 构建基础查询和计数查询
            base_query = select(UserApp, User.name).join(
                User, UserApp.owner_id == User.id
            )
            count_query = (
                select(func.count())
                .select_from(UserApp)
                .join(User, UserApp.owner_id == User.id)
            )

            if query:
                condition = or_(
                    UserApp.name.ilike(f"%{query}%"),
                    UserApp.description.ilike(f"%{query}%"),
                )
                base_query = base_query.where(condition)
                count_query = count_query.where(condition)

            # 获取总记录数
            total_count = session.exec(count_query).one()
            if total_count == 0:
                raise NotFoundError("没有找到任何匹配的用户App")
            # 获取分页数据
            results = session.exec(base_query.offset(offset).limit(limit)).all()

            # 处理结果
            enriched_apps = []
            for app, author_name in results:
                app_data = app.model_dump()
                enriched_apps.append(
                    UserAppManager._enrich_userapp_with_author_from_join(
                        app_data, author_name
                    )
                )

            # 计算总页数
            total_pagess = max(1, (total_count + limit - 1) // limit)

            return {
                "apps": enriched_apps,
                "total_pages": total_pagess,
                "total_count": total_count,
            }
        except NotFoundError as e:
            logger.error(f"search_user_apps error: {e}")
            raise e
        except Exception as e:
            logger.error(f"search_user_apps error: {e}")
            raise DBError(f"搜索用户App失败: {e}")

    @staticmethod
    def list_userapps_by_tags(
        session: Session, tags: list[str], limit: int = 10, offset: int = 0
    ) -> Dict[str, Any]:
        try:
            # 构建基础查询和计数查询
            base_query = select(UserApp, User.name).join(
                User, UserApp.owner_id == User.id
            )
            count_query = (
                select(func.count())
                .select_from(UserApp)
                .join(User, UserApp.owner_id == User.id)
            )

            if tags:
                for tag in tags:
                    condition = UserApp.tags.contains([tag])
                    base_query = base_query.where(condition)
                    count_query = count_query.where(condition)

            # 获取总记录数
            total_count = session.exec(count_query).one()
            if total_count == 0:
                raise NotFoundError("没有找到任何匹配的用户App")
            # 获取分页数据
            results = session.exec(base_query.offset(offset).limit(limit)).all()

            # 处理结果
            enriched_apps = []
            for app, author_name in results:
                app_data = app.model_dump()
                enriched_apps.append(
                    UserAppManager._enrich_userapp_with_author_from_join(
                        app_data, author_name
                    )
                )

            # 计算总页数
            total_pagess = max(1, (total_count + limit - 1) // limit)

            return {
                "apps": enriched_apps,
                "total_pages": total_pagess,
                "total_count": total_count,
            }
        except NotFoundError as e:
            logger.error(f"list_userapps_by_tags error: {e}")
            raise e
        except Exception as e:
            logger.error(f"list_userapps_by_tags error: {e}")
            raise DBError(f"按标签查询用户App失败: {e}")

    @staticmethod
    def get_all_tags(session: Session) -> list[str]:
        """
        获取所有唯一的标签

        Returns:
            所有唯一标签的列表
        """
        try:
            from sqlalchemy import func, text

            # 使用PostgreSQL的unnest函数展开数组并去重
            # 如果不是PostgreSQL，可以改用Python处理
            try:
                # PostgreSQL方式
                result = session.exec(
                    text(
                        "SELECT DISTINCT unnest(tags) as tag "
                        "FROM user_apps "
                        "WHERE tags IS NOT NULL AND array_length(tags, 1) > 0 "
                        "ORDER BY tag"
                    )
                ).all()
                return [row[0] for row in result if row[0]]
            except Exception:
                # 备用方案：Python处理
                logger.info("使用Python方式处理tags去重")
                apps = session.exec(
                    select(UserApp.tags).where(UserApp.tags.is_not(None))
                ).all()

                all_tags = set()
                for tags_array in apps:
                    if tags_array:
                        all_tags.update(tags_array)

                return sorted(list(all_tags))

        except Exception as e:
            logger.error(f"get_all_tags error: {e}")
            raise DBError(f"获取标签列表失败: {e}")

    @staticmethod
    def get_popular_tags(session: Session, limit: int = 20) -> list[dict]:
        """
        获取最受欢迎的标签（按使用频率排序）

        Args:
            session: 数据库会话
            limit: 返回的标签数量限制

        Returns:
            包含标签名称和使用次数的字典列表
        """
        try:
            from sqlalchemy import text

            try:
                # PostgreSQL方式：统计每个标签的使用次数
                result = session.exec(
                    text(
                        "SELECT unnest(tags) as tag, COUNT(*) as count "
                        "FROM user_apps "
                        "WHERE tags IS NOT NULL AND array_length(tags, 1) > 0 "
                        "GROUP BY unnest(tags) "
                        "ORDER BY count DESC, tag ASC "
                        "LIMIT :limit"
                    ).params(limit=limit)
                ).all()

                return [{"tag": row[0], "count": row[1]} for row in result if row[0]]
            except Exception:
                # 备用方案：Python处理
                logger.info("使用Python方式处理标签统计")
                apps = session.exec(
                    select(UserApp.tags).where(UserApp.tags.is_not(None))
                ).all()

                tag_counts = {}
                for tags_array in apps:
                    if tags_array:
                        for tag in tags_array:
                            tag_counts[tag] = tag_counts.get(tag, 0) + 1

                # 按使用次数降序排序
                sorted_tags = sorted(tag_counts.items(), key=lambda x: (-x[1], x[0]))

                return [
                    {"tag": tag, "count": count} for tag, count in sorted_tags[:limit]
                ]

        except Exception as e:
            logger.error(f"get_popular_tags error: {e}")
            raise DBError(f"获取热门标签失败: {e}")
