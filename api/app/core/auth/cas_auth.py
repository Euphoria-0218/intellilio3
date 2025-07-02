import logging
from cas import CASClient
from app.core.config import settings

logger = logging.getLogger(__name__)

# 创建 CASClient 实例
cas_client = CASClient(
    version=3, service_url=settings.CAS_SERVICE_URL, server_url=settings.CAS_SERVER_URL
)


def verify_cas_ticket(ticket: str):
    """
    验证 CAS 票据并返回用户 ID 和用户名
    user_identity_id, user_name
    """
    try:
        # 发送请求到 CAS 服务器进行验证
        result = cas_client.verify_ticket(ticket=ticket)

        if result and result[0]:
            # 尝试从 result 中提取 id 和 username 信息
            user_identity_id = (
                result[0] if isinstance(result, tuple) and result else None
            )
            user_info = (
                result[1] if isinstance(result, tuple) and len(result) > 1 else {}
            )
            user_name = user_info.get("userName")
            return user_identity_id, user_name
        else:
            logger.warning("CAS 验证失败，未获取到有效结果")
            return None, None
    except Exception as e:
        logger.error("CAS 验证过程中出现错误: %s", str(e))
        return None, None
