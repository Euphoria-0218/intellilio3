from sqlmodel import Session, select
from app.models.models import CommunityPost
from app.schemas.error import NotFoundError, DBError
import logging

logger = logging.getLogger(__name__)


class CommunityPostManager:
    @staticmethod
    def create_post(session: Session, post: CommunityPost) -> CommunityPost:
        try:
            session.add(post)
            session.commit()
            session.refresh(post)
            return post
        except Exception as e:
            session.rollback()
            logger.error(f"create_post error: {e}")
            raise DBError(f"发帖失败: {e}")

    @staticmethod
    def get_post_by_id(session: Session, id: str) -> CommunityPost:
        try:
            post = session.exec(
                select(CommunityPost).where(CommunityPost.id == id)
            ).first()
            if not post:
                raise NotFoundError("帖子未找到")
            return post
        except NotFoundError as e:
            logger.warning(f"get_post_by_id error: {e}")
            raise e
        except Exception as e:
            logger.error(f"get_post_by_id error: {e}")
            raise DBError(f"获取帖子失败: {e}")

    @staticmethod
    def update_post(session: Session, id: str, **kwargs) -> CommunityPost:
        try:
            post = session.exec(
                select(CommunityPost).where(CommunityPost.id == id)
            ).first()
            if not post:
                raise NotFoundError("帖子未找到")
            for k, v in kwargs.items():
                if hasattr(post, k):
                    setattr(post, k, v)
            session.add(post)
            session.commit()
            session.refresh(post)
            return post
        except NotFoundError as e:
            session.rollback()
            logger.warning(f"update_post error: {e}")
            raise e
        except Exception as e:
            session.rollback()
            logger.error(f"update_post error: {e}")
            raise DBError(f"更新帖子失败: {e}")

    @staticmethod
    def delete_post(session: Session, id: str) -> bool:
        try:
            post = session.exec(
                select(CommunityPost).where(CommunityPost.id == id)
            ).first()
            if not post:
                raise NotFoundError("帖子未找到")
            session.delete(post)
            session.commit()
            return True
        except NotFoundError as e:
            session.rollback()
            logger.warning(f"delete_post error: {e}")
            raise e
        except Exception as e:
            session.rollback()
            logger.error(f"delete_post error: {e}")
            raise DBError(f"删除帖子失败: {e}")

    @staticmethod
    def search_posts(session: Session, keyword: str, limit: int = 20, offset: int = 0):
        try:
            posts = session.exec(
                select(CommunityPost)
                .where(
                    (CommunityPost.title.contains(keyword))
                    | (CommunityPost.content.contains(keyword))
                )
                .offset(offset)
                .limit(limit)
            ).all()
            if not posts:
                raise NotFoundError("未找到相关帖子")
            return posts
        except NotFoundError as e:
            logger.warning(f"search_posts error: {e}")
            raise e
        except Exception as e:
            logger.error(f"search_posts error: {e}")
            raise DBError(f"搜索帖子失败: {e}")

    @staticmethod
    def list_by_category(
        session: Session, category: str, limit: int = 20, offset: int = 0
    ):
        try:
            posts = session.exec(
                select(CommunityPost)
                .where(
                    category == None
                    if not category
                    else CommunityPost.category.contains([category])
                )
                .offset(offset)
                .limit(limit)
            ).all()
            if not posts:
                raise NotFoundError("未找到相关帖子")
            return posts
        except NotFoundError as e:
            logger.warning(f"list_by_category error: {e}")
            raise e
        except Exception as e:
            logger.error(f"list_by_category error: {e}")
            raise DBError(f"分类查询失败: {e}")

    @staticmethod
    def list_featured(session: Session, limit: int = 20, offset: int = 0):
        try:
            posts = session.exec(
                select(CommunityPost)
                .where(CommunityPost.is_featured == True)
                .offset(offset)
                .limit(limit)
            ).all()
            if not posts:
                raise NotFoundError("未找到精选帖子")
            return posts
        except NotFoundError as e:
            logger.warning(f"list_featured error: {e}")
            raise e
        except Exception as e:
            logger.error(f"list_featured error: {e}")
            raise DBError(f"精选查询失败: {e}")

    @staticmethod
    def like_post(session: Session, id: str, user_id: str) -> CommunityPost:
        try:
            post = session.exec(
                select(CommunityPost).where(CommunityPost.id == id)
            ).first()
            if not post:
                raise NotFoundError("帖子未找到")
            if user_id in (post.liked_user_ids or []):
                raise DBError("请勿重复点赞")
            post.likes += 1
            post.liked_user_ids = (post.liked_user_ids or []) + [user_id]
            session.add(post)
            session.commit()
            session.refresh(post)
            return post
        except NotFoundError as e:
            session.rollback()
            logger.warning(f"like_post error: {e}")
            raise e
        except Exception as e:
            session.rollback()
            logger.error(f"like_post error: {e}")
            raise DBError(f"点赞失败: {e}")

    @staticmethod
    def unlike_post(session: Session, id: str, user_id: str) -> CommunityPost:
        try:
            post = session.exec(
                select(CommunityPost).where(CommunityPost.id == id)
            ).first()
            if not post:
                raise NotFoundError("帖子未找到")
            if user_id not in (post.liked_user_ids or []):
                raise DBError("你未点赞过该帖子")
            post.likes = max(0, post.likes - 1)
            post.liked_user_ids = [
                uid for uid in (post.liked_user_ids or []) if uid != user_id
            ]
            session.add(post)
            session.commit()
            session.refresh(post)
            return post
        except NotFoundError as e:
            session.rollback()
            logger.warning(f"unlike_post error: {e}")
            raise e
        except Exception as e:
            session.rollback()
            logger.error(f"unlike_post error: {e}")
            raise DBError(f"取消点赞失败: {e}")
