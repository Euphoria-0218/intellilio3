import re
import time
import hmac
import hashlib
from app.core.config import settings
import os

SERVER_URL = settings.SERVER_URL
SECRET_KEY = settings.SERVER_SECRET_KEY
FILE_SYSTEM_LOCAL_PATH = settings.FILE_SYSTEM_LOCAL_PATH
TOKEN_EXPIRE_SECONDS = 3600 

def get_static_app_icon_path(file_name) -> str:
    """获取本地应用图标路径，如果父目录不存在则创建"""
    dir_path = f"{FILE_SYSTEM_LOCAL_PATH}/icons/static/"
    os.makedirs(dir_path, exist_ok=True)
    return os.path.join(dir_path, file_name)


def get_user_app_icon_path(file_id : str , ext :str) -> str:
    """获取本地应用图标路径，如果父目录不存在则创建"""
    dir_path = f"{FILE_SYSTEM_LOCAL_PATH}/icons/user/"
    os.makedirs(dir_path, exist_ok=True)
    return os.path.join(dir_path, f"{file_id}{ext}")

def get_user_app_icon_save_dir():
    """获取本地应用图标路径，如果父目录不存在则创建"""
    dir_path = f"{FILE_SYSTEM_LOCAL_PATH}/icons/user/"
    return dir_path

def get_upload_file_path(file_id: str, extension: str) -> str:
    """获取上传文件路径，如果父目录不存在则创建"""
    dir_path = f"{FILE_SYSTEM_LOCAL_PATH}/upload_files/"
    os.makedirs(dir_path, exist_ok=True)
    return os.path.join(dir_path, f"{file_id}.{extension}")


def get_default_icon_path(type: str) -> str:
    """获取默认图标路径"""
    dir_path = f"{FILE_SYSTEM_LOCAL_PATH}/icons/pubilc/"
    if type == "banned":
        return os.path.join(dir_path, "banned.png")
    




def generate_signature(file_id_or_name: str, expiry: int = 0) -> str:
    """生成HMAC签名"""
    message = f"{file_id_or_name}{expiry}".encode('utf-8')
    return hmac.new(SECRET_KEY.encode('utf-8'), message, hashlib.sha256).hexdigest()


def verify_signature(file_id_or_name: str, signature: str, expiry: int = 0) -> bool:
    """验证HMAC签名是否有效
    
    Args:
        file_id_or_name: 文件ID或文件名
        signature: 要验证的签名
        expiry: 过期时间戳(0表示永不过期)
        
    Returns:
        bool: 签名是否有效
    """
    # 重新生成期望的签名
    expected_signature = generate_signature(file_id_or_name, expiry)
    return hmac.compare_digest(expected_signature, signature)

def generatr_expiry():
    return int(time.time()) + TOKEN_EXPIRE_SECONDS


def get_userapp_icon_url(icon: str) -> str:
    """
    判断 icon 字段是 uuid 还是 emoji。
    如果是 uuid，返回 generate_user_icon_url(icon)；
    如果是 emoji，直接返回。
    """
    from app.utils.file import generate_user_icon_url
    uuid_pattern = re.compile(r"^[0-9a-fA-F-]{32,36}$")
    if icon and uuid_pattern.match(icon.replace('-', '')):
        return generate_user_icon_url(icon)
    return icon



def generate_static_icon_url(file_id_or_name: str) -> str:
    """
    生成本地静态带签名的图标URL
    
    Args:
        file_id_or_name: 文件名或文件ID
        expiry: 过期时间戳(0表示永不过期)
        
    Returns:
        str: 带签名的图标URL
    """
    signature = generate_signature(file_id_or_name)
    return SERVER_URL + f"/icons/static/{file_id_or_name}?signature={signature}"

def generate_user_icon_url(file_id: str) -> str:
    """
    生成用户上传图片带签名的图标URL
    
    Args:
        file_id_or_name: 文件名或文件ID
        expiry: 过期时间戳(0表示永不过期)
        
    Returns:
        str: 带签名的图标URL
    """
    signature = generate_signature(file_id)
    return SERVER_URL + f"/icons/user/{file_id}?signature={signature}"

def generate_signed_url(file_id: str, expiry: int = generatr_expiry()) -> str:
    """生成带有签名的文件URL"""
    signature = generate_signature(file_id, expiry=expiry)  # expiry=0 表示永不过期
    return SERVER_URL + f"/files/content/{file_id}?expiry={expiry}&signature={signature}"
