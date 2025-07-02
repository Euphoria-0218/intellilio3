import redis
import logging
from app.core.config import settings
logger = logging.getLogger(__name__)


def test_redis_connection(redis_client):
    try:
        # 尝试执行一个简单的 Redis 命令，例如 ping
        response = redis_client.ping()
        if response:
            logger.info("成功连接到 Redis 服务器。")
        else:
            logger.warning("与 Redis 服务器的连接成功，但 ping 响应异常。")
    except redis.exceptions.ConnectionError as e:
        logger.error(f"无法连接到 Redis 服务器: {e}")
    except redis.exceptions.AuthenticationError as e:
        logger.error(f"Redis 认证失败: {e}")
    except redis.exceptions.RedisError as e:
        logger.error(f"Redis 操作出现错误: {e}")


redis_client = redis.Redis(
    host=settings.REDIS_HOST, port=settings.REDIS_PORT, db=0, password=settings.REDIS_PASSWORD
)


def save_in_redis(redis_client, id: str, data_dict: dict):
    try:
        for field, value in data_dict.items():
            redis_client.hset(id, field, value)
    except redis.exceptions.RedisError as e:
        logger.error(f"保存数据到 Redis 失败: {e}")
        
# redis 清空缓存(必要时启用)
# redis_client.flushall()

# 测试 Redis 连接
test_redis_connection(redis_client)
