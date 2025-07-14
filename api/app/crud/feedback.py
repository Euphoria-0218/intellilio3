from sqlmodel import Session, func, select
from app.models.models import FeedBackStatus, FeedbackData
import logging
from app.schemas.error import DBError, NotFoundError

logger = logging.getLogger(__name__)


class FeedbackManager:
    @staticmethod
    def create_feedback(
        session: Session,
        user_id: str,
        feedback_type: str,
        content: str,
        email: str = "",
    ) -> FeedbackData | None:
        try:
            new_feedback = FeedbackData(
                user_id=user_id,
                feedback_type=feedback_type,
                content=content,
                email=email,
                status=FeedBackStatus.PENDING,
            )
            session.add(new_feedback)
            session.commit()
            logger.info(f"Feedback created with ID: {new_feedback.id}")
            return new_feedback
        except Exception as e:
            session.rollback()
            logger.error(f"create_feedback error: {e}")
            raise DBError(f"创建反馈失败: {e}")

    @staticmethod
    def get_all_feedback(session: Session, page: int = 1, per_page: int = 20):
        try:
            offset = (page - 1) * per_page

            # 获取总记录数
            total_count = session.exec(
                select(func.count()).select_from(select(FeedbackData))
            ).one()

            # 获取分页数据
            feedback_list = session.exec(
                select(FeedbackData).offset(offset).limit(per_page)
            ).all()
            if not feedback_list:
                raise NotFoundError("没有找到反馈数据")

            # 计算总页数
            total_pagess = max(1, (total_count + per_page - 1) // per_page)

            return {
                "data": feedback_list,
                "total_pages": total_pagess,
                "page": page,
                "per_page": per_page,
            }
        except NotFoundError as e:
            logger.error(f"get_all_feedback error: {e}")
            raise e
        except Exception as e:
            logger.error(f"get_all_feedback error: {e}")
            raise DBError(f"获取反馈数据失败: {e}")
