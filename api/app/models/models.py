from uuid import UUID
from uuid import uuid4
from datetime import datetime
from typing import List
from pydantic import EmailStr
from sqlmodel import Enum, SQLModel, Field, Column, Relationship, String
from sqlalchemy import Identity, Integer
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from app.core.auth.password import hashed_password_with_salt, verify_password
from app.utils.time import utc_now_datetime
from app.schemas.app import AppExtraInfo, UserAppExtraInfo
from enum import Enum
from uuid import UUID, uuid4
from datetime import datetime
from sqlmodel import SQLModel, Field


# Shared Enums
class UserRole(str, Enum):
    NORMAL = "normal"
    STUDENT = "student"
    STAFF = "staff"
    ADMIN = "admin"


class UserStatus(str, Enum):
    ACTIVATE = "activate"
    BANNED = "banned"
    PENNING = "penning"


class AuthType(str, Enum):
    LOCAL = "local"  # 普通账号密码登录
    CAS = "cas"  # CAS统一认证登录
    OAUTH = "oauth"  # 第三方OAuth登录


# 用户表，支持认证类型、邮箱、创建时间、最后登录时间、最后登录IP
class User(SQLModel, table=True):
    __tablename__ = "users"
    id: UUID = Field(default_factory=uuid4, primary_key=True, index=True)
    name: str = Field(max_length=100, nullable=False)
    password: str = Field(max_length=100, nullable=True)  # 改为可选，CAS用户无密码
    icon: str | None = Field(max_length=50, default=None)
    role: UserRole = Field(nullable=False)
    status: UserStatus = Field(nullable=False)
    auth_type: AuthType = Field(default=AuthType.LOCAL, nullable=False)  # 认证类型
    cas_id: str | None = Field(
        max_length=100, unique=True, nullable=True, index=True
    )  # CAS唯一标识
    oauth_id: str | None = Field(
        max_length=100, unique=True, nullable=True, index=True
    )  # OAuth唯一标识
    email: EmailStr | None = Field(
        max_length=255, unique=True, nullable=True, index=True
    )  # 邮箱
    created_at: datetime = Field(default_factory=utc_now_datetime)
    last_login_at: datetime | None = Field(default=None)
    last_login_ip: str | None = Field(max_length=50, default=None)

    @property
    def is_banned(self):
        return self.status == UserStatus.BANNED

    @property
    def role_description(self):
        role_mapping = {
            UserRole.STUDENT: "学生",
            UserRole.STAFF: "教职工",
            UserRole.ADMIN: "管理员",
        }
        return role_mapping.get(self.role)

    @property
    def is_admin(self):
        return self.role == UserRole.ADMIN

    @property
    def account_age(self):
        now = utc_now_datetime()
        return (now - self.created_at).days

    @property
    def has_recent_login(self):
        if self.last_login_at:
            now = utc_now_datetime()
            return (now - self.last_login_at).days <= 7
        return False

    @property
    def get_id(self):
        return self.id

    @classmethod
    def create_local_user(
        cls, email, name: str, password: str, role: UserRole, status: UserStatus
    ):
        """创建普通用户"""
        return cls(
            email=email,
            name=name,
            password=hashed_password_with_salt(password),  # 存储哈希后的密码
            role=role,
            status=status,
            auth_type=AuthType.LOCAL,
        )

    @classmethod
    def create_cas_user(cls, cas_id: str, name: str, role: UserRole):
        """创建CAS用户"""
        return cls(
            name=name,
            password=None,  # CAS用户无密码
            role=role,
            status=UserStatus.ACTIVATE,
            auth_type=AuthType.CAS,
            cas_id=cas_id,
        )

    def verify_local_user_password(self, password: str) -> bool:
        """验证密码(仅对本地用户有效)"""
        if self.auth_type != AuthType.LOCAL:
            return False
        return verify_password(password, self.password)


class Icon(SQLModel, table=True):
    __tablename__ = "icons"
    id: UUID = Field(default_factory=uuid4, primary_key=True, index=True)
    enable: bool = Field(default=True, nullable=False, description="是否启用")
    name: str = Field(max_length=50, nullable=False, description="文件名")
    size: int = Field(nullable=False, description="文件大小")
    extension: str = Field(max_length=10, nullable=False, description="文件扩展名")
    mime_type: str = Field(max_length=50, nullable=False, description="MIME类型")
    created_by: UUID = Field(nullable=False, description="创建人ID")
    created_at: datetime = Field(
        default_factory=utc_now_datetime, description="创建时间"
    )


class App(SQLModel, table=True):
    __tablename__ = "apps"
    id: UUID = Field(default_factory=uuid4, primary_key=True, index=True)
    name: str = Field(max_length=50, nullable=False, unique=True)
    author: str = Field(max_length=50, nullable=False)
    description: str = Field(nullable=False)
    tags: List[str] = Field(sa_column=Column(ARRAY(String)))
    mode: str = Field(max_length=50, nullable=False)
    status: bool = Field(default=True, nullable=False)
    source: str = Field(max_length=50, nullable=False)
    icon: str = Field(max_length=50, nullable=False, unique=True)
    api_key: str = Field(nullable=False)
    index: int = Field(sa_column=Column(Integer, Identity(start=1, increment=1)))
    extraInfo: AppExtraInfo = Field(
        sa_column=Column(JSONB), default_factory=AppExtraInfo
    )
    input: dict | None = Field(sa_column=Column(JSONB), default=None)


class UserApp(SQLModel, table=True):
    __tablename__ = "user_apps"
    id: UUID = Field(default_factory=uuid4, primary_key=True, index=True)
    owner_id: UUID = Field(nullable=False)
    prompt: str = Field(nullable=False)
    name: str = Field(max_length=50, nullable=False, unique=True)
    description: str = Field(nullable=False)
    tags: List[str] = Field(sa_column=Column(ARRAY(String)))
    mode: str = Field(max_length=50, nullable=False)
    status: bool = Field(default=True, nullable=False)
    icon: str = Field(max_length=50, nullable=False)
    extraInfo: UserAppExtraInfo = Field(
        sa_column=Column(JSONB), default_factory=UserAppExtraInfo
    )
    is_public: bool = Field(default=False, nullable=False)
    updated_at: datetime = Field(default_factory=utc_now_datetime)
    created_at: datetime = Field(default_factory=utc_now_datetime)


class Conversation(SQLModel, table=True):
    __tablename__ = "conversations"
    id: UUID = Field(default_factory=uuid4, primary_key=True, index=True)
    app_id: UUID = Field(nullable=False)
    app_type: str = Field(max_length=50, nullable=False)
    user_id: UUID = Field(nullable=False)
    name: str = Field(max_length=50, nullable=False)
    created_at: datetime = Field(default_factory=utc_now_datetime)
    updated_at: datetime = Field(default_factory=utc_now_datetime)
    pinned: bool = Field(default=False)


class UserProfile(SQLModel, table=True):
    __tablename__ = "user_profiles"
    user_id: UUID = Field(primary_key=True, index=True)
    user_info: dict = Field(sa_column=Column(JSONB))
    personalized_info: str = Field(default="")


class FeedBackStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class FeedbackData(SQLModel, table=True):
    __tablename__ = "feedback"
    id: UUID = Field(default_factory=uuid4, primary_key=True, index=True)
    user_id: UUID = Field(nullable=False)
    email: str | None = Field(max_length=50, default=None)
    feedback_type: str = Field(max_length=50, nullable=False)
    content: str = Field(nullable=False)
    created_at: datetime = Field(default_factory=utc_now_datetime)
    status: FeedBackStatus = Field(nullable=False)


class File(SQLModel, table=True):
    __tablename__ = "files"
    id: UUID = Field(primary_key=True, default_factory=uuid4)
    source: str = Field(max_length=50, nullable=False)
    name: str = Field(max_length=50, nullable=False)
    size: int = Field(nullable=False)
    extension: str = Field(max_length=10, nullable=False)
    mime_type: str = Field(max_length=50, nullable=False)
    created_by: UUID = Field(nullable=False)
    created_at: datetime = Field(default_factory=utc_now_datetime)


class CommunityPost(SQLModel, table=True):
    __tablename__ = "community_posts"
    id: UUID = Field(default_factory=uuid4, primary_key=True, index=True)
    user_id: UUID = Field(nullable=False, description="发帖用户ID")
    title: str = Field(max_length=100, nullable=False, description="标题")
    content: str = Field(nullable=False, description="内容")
    category: list[str] = Field(
        sa_column=Column(ARRAY(String)), description="分类(字符串数组)"
    )
    is_featured: bool = Field(default=False, description="是否精选")
    likes: int = Field(default=0, description="点赞数")
    liked_user_ids: list[str] = Field(
        sa_column=Column(ARRAY(String)),
        default_factory=list,
        description="点赞用户ID列表",
    )
    created_at: datetime = Field(
        default_factory=utc_now_datetime, description="创建时间"
    )
    updated_at: datetime = Field(
        default_factory=utc_now_datetime, description="更新时间"
    )
