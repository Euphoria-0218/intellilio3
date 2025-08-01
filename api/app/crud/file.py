from sqlmodel import Session, select
from app.models.models import File, Icon
import logging
from app.schemas.error import NotFoundError, DBError

logger = logging.getLogger(__name__)


class FileManager:

    @staticmethod
    def add_file(session: Session, file: File) -> File:
        try:
            session.add(file)
            session.commit()
            return file
        except Exception as e:
            session.rollback()
            logger.error(f"add_file error: {e}")
            raise DBError(f"添加文件失败: {e}")

    @staticmethod
    def get_file_by_id(session: Session, id: str) -> File:
        try:
            file = session.exec(select(File).where(File.id == id)).first()
            if not file:
                raise NotFoundError("文件未找到")
            return file
        except NotFoundError as e:
            logger.error(f"get_file_by_id error: {e}")
            raise e
        except Exception as e:
            logger.error(f"get_file_by_id error: {e}")
            raise DBError(f"获取文件失败: {e}")


class IconManager:
    @staticmethod
    def create_icon(session: Session, icon: Icon) -> Icon:
        try:
            session.add(icon)
            session.commit()
            session.refresh(icon)
            return icon
        except Exception as e:
            session.rollback()
            logger.error(f"create_icon error: {e}")
            raise DBError(f"添加图标失败: {e}")

    @staticmethod
    def get_icon_by_id(session: Session, id: str) -> Icon:
        try:
            icon = session.exec(select(Icon).where(Icon.id == id)).first()
            if not icon:
                raise NotFoundError("图标未找到")
            return icon
        except NotFoundError as e:
            raise e
        except Exception as e:
            logger.error(f"get_icon_by_id error: {e}")
            raise DBError(f"获取图标失败: {e}")

    @staticmethod
    def update_icon(session: Session, id: str, **kwargs) -> Icon:
        try:
            icon = session.exec(select(Icon).where(Icon.id == id)).first()
            if not icon:
                raise NotFoundError("图标未找到")
            for k, v in kwargs.items():
                if hasattr(icon, k):
                    setattr(icon, k, v)
            session.add(icon)
            session.commit()
            session.refresh(icon)
            return icon
        except Exception as e:
            session.rollback()
            logger.error(f"update_icon error: {e}")
            raise DBError(f"更新图标失败: {e}")

    @staticmethod
    def delete_icon(session: Session, id: str) -> bool:
        try:
            icon = session.exec(select(Icon).where(Icon.id == id)).first()
            if not icon:
                raise NotFoundError("图标未找到")
            session.delete(icon)
            session.commit()
            return True
        except Exception as e:
            session.rollback()
            logger.error(f"delete_icon error: {e}")
            raise DBError(f"删除图标失败: {e}")

    @staticmethod
    def list_icons(
        session: Session, user_id: str = None, limit: int = 20, offset: int = 0
    ):
        try:
            query = select(Icon)
            if user_id:
                query = query.where(Icon.user_id == user_id)
            icons = session.exec(query.offset(offset).limit(limit)).all()
            return icons
        except Exception as e:
            logger.error(f"list_icons error: {e}")
            raise DBError(f"查询图标列表失败: {e}")
