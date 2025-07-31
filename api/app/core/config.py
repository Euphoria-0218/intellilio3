from typing import Self
from pydantic_core import MultiHostUrl
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import EmailStr, Field, field_validator, model_validator
from pydantic import PostgresDsn
import logging
from logging.handlers import RotatingFileHandler
import gzip
import os


class SystemSettings(BaseSettings):
    """
    系统级设置
    """

    ENABLE_USER_LOGIN_WITH_EMAIL: bool = Field(
        description="是否允许用户使用邮箱登录", default=False
    )

    ENABLE_USER_LOGIN_WITH_CAS: bool = Field(
        description="是否允许用户使用CAS登录", default=True
    )

    ENABLE_USER_REGISTER: bool = Field(description="是否允许用户注册", default=True)

    SYSTEM_VERSION: str = Field(description="系统版本", default="3.0.0beta")


class ServerConfig(BaseSettings):
    """
    后端配置
    """

    SERVER_PORT: int = Field(
        description="服务端口",
        default=8000,
    )

    SERVER_NAME: str = Field(
        description="服务名称",
        default="nnu_deepseek",
    )

    SERVER_HOST: str = Field(
        description="服务地址",
        default="0.0.0.0",
    )

    SERVER_URL: str = Field(
        description="对外访问服务地址",
        default="http://127.0.0.1:8000",
    )

    SERVER_FRONTEND_HOST: str = Field(
        description="前端地址",
        default="http://127.0.0.1:3123",
    )

    SERVER_CORS_URL: str = Field(
        description="跨域选项",
        default="*",
    )

    SERVER_PLATFORM_CONSOLE_URL: str = Field(
        description="后台地址",
        default="http://223.2.21.14:5184/v1",
    )

    SERVER_APIKEY: str = Field(
        description="开放apikey",
        default="nnuai123456",
    )

    SERVER_SECRET_KEY: str = Field(
        description="加密密钥",
        default="nnuai123456",
    )

    SERVER_EMAIL_ENABLED: bool = Field(
        description="是否启用邮件发送",
        default=True,
    )

    SERVER_DEFAULT_APP_API_KEY: str = Field(
        description="默认应用API密钥",
        default="app-qyx5Krr5VAjssKJNsP8sLD4x",
    )


class LogConfig(BaseSettings):
    """
    日志配置
    """

    LOG_LEVEL: str = Field(
        description="日志级别",
        default="DEBUG",
    )

    LOG_FILE: str = Field(
        description="日志文件",
        default="./volumes/log/server.log",
    )

    LOG_MAX_BYTES: int = Field(
        description="日志文件最大字节数",
        default=1024 * 1024 * 10,
    )

    @field_validator("LOG_FILE", mode="before")
    def validate_log_paths(cls, v):
        """验证路径是否存在，如果不存在则创建"""
        dir_path = os.path.dirname(v) if "." in os.path.basename(v) else v
        # 创建目录（如果不存在）
        os.makedirs(dir_path, exist_ok=True)
        return v


class FileSystemConfig(BaseSettings):
    """
    文件系统配置
    """

    FILE_SYSTEM_TYPE: str = Field(
        description="文件系统类型",
        default="local",
    )

    FILE_SYSTEM_LOCAL_PATH: str = Field(
        description="本地文件系统路径",
        default="./volumes/storage",
    )

    APP_ICON_PATH: str = Field(
        description="应用图标路径",
        default="./volumes/storage/apps_icon",
    )

    FILE_SYSTEM_S3_ENDPOINT_URL: str = Field(
        description="S3文件系统端点URL",
        default="",
    )

    @field_validator("FILE_SYSTEM_LOCAL_PATH", "APP_ICON_PATH", mode="before")
    def validate_file_paths(cls, v):
        """验证路径是否存在，如果不存在则创建"""
        dir_path = os.path.dirname(v) if "." in os.path.basename(v) else v
        # 创建目录（如果不存在）
        os.makedirs(dir_path, exist_ok=True)
        return v


class RedisConfig(BaseSettings):
    """
    Redis配置
    """

    REDIS_HOST: str = Field(
        description="Redis主机地址",
        default="127.0.0.1",
    )

    REDIS_PORT: int = Field(
        description="Redis端口",
        default=6379,
    )

    REDIS_PASSWORD: str = Field(
        description="Redis密码",
        default="nnuai123456",
    )


class SQLConfig(BaseSettings):
    """
    数据库系统配置
    """

    SQL_SCHEME: str = Field(
        description="数据库类型",
        default="postgresql",
    )

    SQL_HOST: str = Field(
        description="数据库主机地址",
        default="127.0.0.1",
    )

    SQL_PORT: int = Field(
        description="数据库端口",
        default=5432,
    )

    SQL_USER: str = Field(
        description="数据库用户名",
        default="nnu_deepseek",
    )

    SQL_PASSWORD: str = Field(
        description="数据库密码",
        default="nnuai123456",
    )

    SQL_DATABASE: str = Field(
        description="数据库名称",
        default="nnu_deepseek",
    )

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> PostgresDsn:
        return MultiHostUrl.build(
            scheme=self.SQL_SCHEME,
            username=self.SQL_USER,
            password=self.SQL_PASSWORD,
            host=self.SQL_HOST,
            port=self.SQL_PORT,
            path=self.SQL_DATABASE,
        )


class TokenServiceConfig(BaseSettings):
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        description="访问令牌过期时间（分钟）",
        default=24,
    )

    REFRESH_TOKEN_EXPIRE_MINUTES: int = Field(
        description="刷新令牌过期时间（分钟）",
        default=168,
    )

    ACCESS_SECRET_KEY: str = Field(
        description="访问令牌密钥",
        default="nnuai123456",
    )

    REFRESH_SECRET_KEY: str = Field(
        description="刷新令牌密钥",
        default="nnuai123456789",
    )

    ALGORITHM: str = Field(
        description="算法",
        default="HS256",
    )


class CasServiceConfig(BaseSettings):
    """
    CAS配置
    """

    CAS_SERVICE_URL: str = Field(
        description="CAS票据获取前端地址",
        default="http://127.0.0.1:3123/",  # 一定要在最后加 / 这个
    )

    CAS_SERVER_URL: str = Field(
        description="CAS 认证服务地址",
        default="https://authserver.nnu.edu.cn/authserver/",
    )


class SMTPConfig(BaseSettings):
    """
    SMTP配置
    """

    SMTP_TLS: bool = Field(
        description="是否使用TLS加密",
        default=True,
    )

    SMTP_SSL: bool = Field(
        description="是否使用SSL加密",
        default=False,
    )

    SMTP_PORT: int = Field(
        description="SMTP端口",
        default=587,
    )

    SMTP_HOST: str = Field(
        description="SMTP主机地址",
        default="smtp.qq.com",
    )

    SMTP_USER: str = Field(
        description="SMTP用户名",
        default="",
    )

    SMTP_PASSWORD: str = Field(
        description="SMTP密码 或授权码",
        default="",
    )

    EMAILS_FROM_EMAIL: EmailStr = Field(
        description="发件人邮箱",
        default="1570585752@qq.com",
    )

    EMAILS_FROM_NAME: EmailStr = Field(
        description="发件人名称",
        default="1570585752@qq.com",
    )

    EMAIL_RESET_TOKEN_EXPIRE_HOURS: int = Field(
        description="重置密码链接过期时间（小时）",
        default=2,
    )

    TEST_EMAIL: EmailStr = Field(
        description="测试邮箱",
        default="1570585752@qq.com",
    )

    @model_validator(mode="after")
    def _set_default_emails_from(self) -> Self:
        if not self.EMAILS_FROM_NAME:
            self.EMAILS_FROM_NAME = "NNUAIGC@qq.com"
        return self

    @property
    def emails_enabled(self) -> bool:
        return bool(self.SMTP_HOST and self.EMAILS_FROM_EMAIL)


class DefaultUserConfig(BaseSettings):
    """
    默认用户配置
    """

    DEFAULT_USER_EMAIL: EmailStr = Field(
        description="默认用户邮箱",
        default="1570585752@qq.com",
    )

    DEFAULT_USER_PASSWORD: str = Field(
        description="默认用户密码",
        default="nnuai123456",
    )

    DEFAULT_USER_FIRST_NAME: str = Field(
        description="默认用户名",
        default="nnuai",
    )


class ChangelogConfig(BaseSettings):
    """
    ChangeLog配置
    """

    CHANGELOG_FILE_PATH: str = Field(
        description="ChangeLog文件",
        default="./volumes/storage/changelog/changelog.json",
    )


class SiliconFlowConfig(BaseSettings):
    """
    SiliconFlow配置
    """

    SILICONFLOW_API_KEY: str = Field(
        description="SiliconFlow API密钥",
        default="",
    )

    SILICONFLOW_API_URL: str = Field(
        description="SiliconFlow API URL",
        default="https://api.siliconflow.com/v1",
    )


class TongYiQwenConfig(BaseSettings):
    """
    通义千问配置
    """

    TONGYI_QWEN_API_KEY: str = Field(
        description="通义千问 API密钥",
        default="",
    )

    TONGYI_QWEN_API_URL: str = Field(
        description="通义千问 API URL",
        default="https://dashscope.aliyuncs.com/compatible-mode/v1",
    )


class HeyGenConfig(BaseSettings):
    """
    HeyGen配置
    """

    HEYGEN_BASE_URL: str = Field(
        description="HeyGen API URL",
        default="https://api.heygen.com",
    )

    HEYGEN_API_KEY: str = Field(
        description="HeyGen API密钥",
        default="",
    )


class Config(
    SystemSettings,
    ServerConfig,
    RedisConfig,
    SQLConfig,
    TokenServiceConfig,
    FileSystemConfig,
    CasServiceConfig,
    ChangelogConfig,
    SMTPConfig,
    LogConfig,
    DefaultUserConfig,
    SiliconFlowConfig,
    TongYiQwenConfig,
    HeyGenConfig,
):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        env_ignore_empty=True,
    )


def generate_env_file(config: Config):
    with open(".env", "w", encoding="UTF-8") as f:
        for field in config.model_fields:
            value = getattr(config, field)
            f.write(f"{field}={value}\n")


def compress_log(log_file):
    """压缩日志文件"""
    with open(log_file, "rb") as f_in:
        with gzip.open(f"{log_file}.gz", "wb") as f_out:
            f_out.writelines(f_in)
    os.remove(log_file)


def setup_logging(log_file, max_bytes=200 * 1024 * 1024, backup_count=5):
    """设置日志，支持滚动和压缩"""
    log_format = "%(asctime)s - %(levelname)s - %(message)s"

    # 自定义处理器，在滚动时压缩旧日志
    class CompressingRotatingFileHandler(RotatingFileHandler):
        def doRollover(self):
            super().doRollover()
            # 压缩除当前日志外的所有备份日志
            for i in range(1, self.backupCount + 1):
                log_to_compress = f"{self.baseFilename}.{i}"
                if os.path.exists(log_to_compress):
                    compress_log(log_to_compress)

    # 配置日志
    logging.basicConfig(
        level=logging.INFO,
        format=log_format,
        handlers=[
            CompressingRotatingFileHandler(
                log_file, maxBytes=max_bytes, backupCount=backup_count, encoding="utf-8"
            ),
            logging.StreamHandler(),
        ],
    )


settings = Config()


if __name__ == "__main__":
    settings = Config()
    generate_env_file(settings)
    print(settings.model_dump())
