from slowapi import Limiter
from app.core.config import settings
from ipaddress import ip_address
from starlette.requests import Request

def get_ipaddr(request: Request) -> str:
    """
    获取客户端IP地址（改进版）
    返回优先级：
    1. X-Forwarded-For第一个有效IP（需配合代理使用）
    2. 直接连接的客户端IP
    3. 回退到127.0.0.1
    """
    # 处理标准格式的X-Forwarded-For
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        # 取第一个IP（代理服务器会追加IP，最左边的才是原始客户端）
        client_ip = forwarded_for.split(",")[0].strip()
        
        # 简单验证IP格式（可选）
        try:
            ip_address(client_ip.split("%")[0])  # 处理IPv6的zone index
            return client_ip
        except ValueError:
            pass  # 如果IP无效，继续下面的逻辑

    # 处理直接连接的情况
    if request.client and request.client.host:
        # 去除端口部分（如果是IPv6带端口的情况）
        return request.client.host.split(":")[0]

    return "127.0.0.1"


limiter = Limiter(
    key_func=get_ipaddr,
    storage_uri=f"redis://:{settings.REDIS_PASSWORD}@{settings.REDIS_HOST}:{settings.REDIS_PORT}/",
)
