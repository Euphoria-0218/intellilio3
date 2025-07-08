from typing import Annotated
import jwt
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta, timezone
from app.schemas.token import TokenPayload
from app.utils.ip import get_client_ip
from app.core.config import settings

# JWT 密钥和过期时间设置
JWT_ACCESS_SECRET_KEY = settings.ACCESS_SECRET_KEY  
JWT_REFRESH_SECRET_KEY = settings.REFRESH_SECRET_KEY
JWT_ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES
REFRESH_TOKEN_EXPIRE_MINUTES = settings.REFRESH_TOKEN_EXPIRE_MINUTES

# 用于从请求头中获取令牌的安全方案
security = HTTPBearer()


def create_access_token(data: dict) -> str:
    """
    创建 JWT 访问令牌
    :param data: 要包含在令牌中的数据
    data示例：
    
    
    id: str | None = None
    name: str | None = None
    role: str | None = None
    status: str | None = None
    ip: IPvAnyAddress | None = None
    client_type: str | None = None
    
    
    :return: 生成的 JWT 访问令牌
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    now = datetime.now(timezone.utc)
    to_encode.update({"exp": expire ,"nbf": now})
    encoded_jwt = jwt.encode(to_encode, JWT_ACCESS_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return encoded_jwt


def create_refresh_token(data: dict) -> str:
    """
    创建 JWT 刷新令牌
    :param data: 要包含在令牌中的数据
    data示例：
    
    
    id: str | None = None
    name: str | None = None
    role: str | None = None
    status: str | None = None
    ip: IPvAnyAddress | None = None
    client_type: str | None = None
    
    
    :return: 生成的 JWT 刷新令牌
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=REFRESH_TOKEN_EXPIRE_MINUTES
    )
    now = datetime.now(timezone.utc)
    to_encode.update({"exp": expire ,"nbf": now})
    encoded_jwt = jwt.encode(to_encode, JWT_REFRESH_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return encoded_jwt


def verify_access_token(request: Request, credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """
    验证 JWT 令牌
    :param credentials: 从请求头中获取的令牌凭证
    :return: 解析后的令牌数据
    
    
    
    id: str | None = None
    name: str | None = None
    role: str | None = None
    status: str | None = None
    ip: IPvAnyAddress | None = None
    client_type: str | None = None
    
    
    """
    token = credentials.credentials
    ip = get_client_ip(request) 
    try:
        payload = jwt.decode(token, JWT_ACCESS_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        if payload["status"] == "banned":
            raise HTTPException(status_code=401, detail="用户状态异常")
        
        if payload["client_type"] != "web":
            if ip != payload["ip"]:
                raise HTTPException(status_code=401, detail="IP地址不匹配")
        
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token 已经过期")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="无效 Token")


def verify_refresh_token(request: Request, credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """
    验证 JWT 令牌
    :param credentials: 从请求头中获取的令牌凭证
    :return: 解析后的令牌数据
    
    id: str | None = None
    name: str | None = None
    role: str | None = None
    status: str | None = None
    ip: IPvAnyAddress | None = None
    client_type: str | None = None
    
    """
    token = credentials.credentials
    ip = get_client_ip(request)
    try:
        payload = jwt.decode(token, JWT_REFRESH_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        if payload["status"] == "banned":
            raise HTTPException(status_code=401, detail="用户状态异常")
        
        if payload["client_type"] != "web":
            if ip != payload["ip"]:
                raise HTTPException(status_code=401, detail="IP地址不匹配")

        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token 已经过期")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="无效 Token")



def verify_admin_access_token(request: Request, credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """
    验证 JWT 令牌 并 判断是否为管理员
    :param credentials: 从请求头中获取的令牌凭证
    :return: 解析后的令牌数据
    
    
    
    id: str | None = None
    name: str | None = None
    role: str | None = None
    status: str | None = None
    ip: IPvAnyAddress | None = None
    client_type: str | None = None
    
    
    """
    token = credentials.credentials
    ip = get_client_ip(request) 
    try:
        payload = jwt.decode(token, JWT_ACCESS_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        if payload["status"] == "banned":
            raise HTTPException(status_code=401, detail="用户状态异常")
        
        if payload["client_type"] != "web":
            if ip != payload["ip"]:
                raise HTTPException(status_code=401, detail="IP地址不匹配")
        
        if payload["role"] != "admin":
            raise HTTPException(status_code=401, detail="用户无权限")
        
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token 已经过期")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="无效 Token")




UserPayloadDep = Annotated[dict, Depends(verify_access_token)]
AdminPayloadDep = Annotated[dict, Depends(verify_admin_access_token)]