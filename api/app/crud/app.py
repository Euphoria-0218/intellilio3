from sqlmodel import Session, select, func
from sqlalchemy.exc import SQLAlchemyError, IntegrityError, MultipleResultsFound
from app.models.models import App
from app.schemas.app import AppExtraInfo
from typing import List, Dict, Any
import logging
from pydantic import ValidationError

from app.schemas.error import NotFoundError, DBError

logger = logging.getLogger(__name__)


class AppManager:
    @staticmethod
    def get_app_by_id(session: Session, app_id: str) -> App:
        try:
            app = session.exec(select(App).where(App.id == app_id)).first()
            if not app:
                raise NotFoundError("App未找到")
            return app
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_app_by_id error: {e}")
            raise DBError(f"获取App失败: {e}")

    @staticmethod
    def create_app(
        session: Session,
        name: str,
        author: str,
        tags: List[str],
        mode: str,
        status: bool,
        source: str,
        icon: str,
        api_key: str,
        description: str = None,
        app_extra_info: AppExtraInfo = None,
    ) -> App | None:
        """Create new app with validation and transaction handling"""
        try:
            new_app = App(
                name=name,
                author=author,
                description=description,
                tags=tags,
                mode=mode,
                status=status,
                source=source,
                icon=icon,
                api_key=api_key,
                extraInfo=app_extra_info,
            )
            session.add(new_app)
            session.commit()
            return new_app
        except Exception as e:
            session.rollback()
            logger.error(f"Database error creating app: {str(e)}", exc_info=True)
            raise DBError(f"创建应用失败: {e}")

    @staticmethod
    def delete_app(session: Session, app_id: str) -> bool:
        try:
            """Delete app with proper transaction handling"""
            app = AppManager.get_app_by_id(session, app_id)
            if not app:
                raise NotFoundError("App未找到")
            session.delete(app)
            session.commit()
            return True
        except NotFoundError as e:
            session.rollback()
            raise e
        except Exception as e:
            session.rollback()
            raise DBError(f"删除应用失败: {e}")

    @staticmethod
    def update_app_status(
        session: Session, app_id: str, new_status: bool
    ) -> bool | None:
        """Update app status with transaction handling"""
        try:
            app = AppManager.get_app_by_id(session, app_id)
            if not app:
                raise NotFoundError("App未找到")
            app.status = new_status
            session.add(app)
            session.commit()
            return app.status
        except NotFoundError as e:
            session.rollback()
            raise e
        except Exception as e:
            session.rollback()
            raise DBError(f"更新应用状态失败: {e}")

    @staticmethod
    def update_app_info(session: Session, update_app: App) -> bool | None:
        """Update app info"""
        try:
            app = AppManager.get_app_by_id(session, update_app.id)
            app.name = update_app.name
            app.author = update_app.author
            app.description = update_app.description
            app.tags = update_app.tags
            app.mode = update_app.mode
            app.source = update_app.source
            app.icon = update_app.icon
            app.extraInfo = update_app.extraInfo
            app.status = update_app.status
            app.api_key = update_app.api_key
            app.description = update_app.description
            app.extraInfo = update_app.extraInfo

            session.add(app)
            session.commit()
            return app.status

        except SQLAlchemyError as e:
            session.rollback()
            logger.error(
                f"Database error updating status for app {update_app.id}: {str(e)}",
                exc_info=True,
            )
            return None

    @staticmethod
    def get_all_apps(
        session: Session, page: int = 1, per_page: int = 20
    ) -> Dict[str, Any] | None:
        try:
            """Get paginated apps with proper count calculation"""
            if page < 1:
                page = 1
            if per_page < 1 or per_page > 100:
                per_page = 20

            offset = (page - 1) * per_page

            # Get paginated results
            query = select(App).where(App.status == True).order_by(App.index)
            apps = session.exec(query.offset(offset).limit(per_page)).all()

            # Get total count
            total_count = session.exec(
                select(func.count()).select_from(App).where(App.status == True)
            ).one()
            if total_count == 0:
                raise NotFoundError("没有找到相关的应用")
            # Calculate total pages
            total_pages = max(1, (total_count + per_page - 1) // per_page)

            return {
                "apps": apps,
                "total_pages": total_pages,
                "page": page,
                "per_page": per_page,
            }
        except NotFoundError as e:
            raise e
        except Exception as e:
            raise DBError(f"获取应用失败: {e}")

    @staticmethod
    def get_apps_by_tags(
        session: Session, tags: List[str], page: int = 1, per_page: int = 20
    ) -> Dict[str, Any] | None:
        try:
            """Get apps by tags with pagination"""
            if page < 1:
                page = 1
            if per_page < 1 or per_page > 100:
                per_page = 20

            offset = (page - 1) * per_page

            # Get paginated results
            query = (
                select(App)
                .where(App.status == True)
                .filter(App.tags.contains(tags))
                .order_by(App.index)
            )

            apps = session.exec(query.offset(offset).limit(per_page)).all()

            # Get total count with same filters
            count_query = (
                select(func.count())
                .where(App.status == True)
                .filter(App.tags.contains(tags))
            )
            total_count = session.exec(count_query).one()

            if total_count == 0:
                raise NotFoundError("没有找到相关的应用")
            # Calculate total pages
            total_pages = max(1, (total_count + per_page - 1) // per_page)

            return {
                "apps": apps,
                "total_pages": total_pages,
                "page": page,
                "per_page": per_page,
            }
        except NotFoundError as e:
            raise e
        except Exception as e:
            raise DBError(f"获取应用失败: {e}")

    @staticmethod
    def recommend_apps(
        session: Session, limit: int = 10
    ) -> List[Dict[str, Any]] | None:
        try:
            """Get recommended apps with efficient random sampling"""
            if limit < 1 or limit > 20:
                limit = 10

            # More efficient random sampling for larger tables
            statement = (
                select(App).where(App.status == True).order_by(App.index).limit(limit)
            )

            apps = session.exec(statement).all()
            if not apps:
                raise NotFoundError("没有推荐的应用")
            return apps
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_recommend_apps error: {e}")
            raise DBError(f"获取推荐应用失败: {e}")

    @staticmethod
    def default_app(session: Session) -> App | None:
        try:
            """Get default app with proper error handling"""
            statement = select(App).where(App.index == 1, App.status == True)
            result = session.exec(statement)
            app = result.one_or_none()
            if not app:
                raise NotFoundError("没有默认的应用")
            return app
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_default_app error: {e}")
            raise DBError(f"获取默认应用失败: {e}")

    @staticmethod
    def search_apps(
        session: Session, query: str, page: int = 1, per_page: int = 20
    ) -> Dict[str, Any] | None:
        """Search apps by name, description or tags with pagination"""
        if page < 1:
            page = 1
        if per_page < 1 or per_page > 100:
            per_page = 20

        offset = (page - 1) * per_page

        # Prepare search pattern (case-insensitive)
        search_pattern = f"%{query.lower()}%"

        # Build the search query
        search_query = (
            select(App)
            .where(App.status == True)
            .where(
                (func.lower(App.name).like(search_pattern))
                | (func.lower(App.description).like(search_pattern))
                | (func.array_to_string(App.tags, ",").like(search_pattern))
            )
            .order_by(App.index)
        )

        # Get paginated results
        apps = session.exec(search_query.offset(offset).limit(per_page)).all()

        # Get total count with same filters
        count_query = (
            select(func.count())
            .where(App.status == True)
            .where(
                (func.lower(App.name).like(search_pattern))
                | (func.lower(App.description).like(search_pattern))
                | (func.array_to_string(App.tags, ",").like(search_pattern))
            )
        )
        total_count = session.exec(count_query).one()
        if total_count == 0:
            raise NotFoundError("没有找到相关的应用")
        # Calculate total pages
        total_pages = max(1, (total_count + per_page - 1) // per_page)

        return {
            "apps": apps,
            "total_pages": total_pages,
            "page": page,
            "per_page": per_page,
        }

    @staticmethod
    def get_all_tags(session: Session) -> List[str]:
        """Get all unique tags from all apps"""
        try:
            # 获取所有启用的app的tags
            apps = session.exec(select(App.tags).where(App.status == True)).all()

            # 展平所有tags并去重
            all_tags = set()
            for app_tags in apps:
                if app_tags:  # 确保tags不为空
                    all_tags.update(app_tags)
            if not all_tags:
                raise NotFoundError("没有找到任何tags")
            # 转换为排序后的列表
            return sorted(list(all_tags))
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_all_tags error: {e}")
            raise DBError(f"获取tags失败: {e}")
