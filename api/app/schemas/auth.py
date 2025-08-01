from pydantic import BaseModel, EmailStr, field_validator, Field
from datetime import datetime
import logging

from app.schemas.error import ValidationError

logger = logging.getLogger(__name__)


class UserLogin(BaseModel):
    email: str
    password: str
    client_type: str


class UserRegister(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=50)
    password: str = Field(..., min_length=8, max_length=50)
    invitation_code: str = Field(..., min_length=9, max_length=9)


    def password_complexity(self):
        v = self.password
        if not any(char.isdigit() for char in v):
            raise ValidationError("密码必须包含至少一个数字")
        if not any(char.isupper() for char in v):
            raise ValidationError("密码必须包含至少一个大写字母")
        if not any(char.islower() for char in v):
            raise ValidationError("密码必须包含至少一个小写字母")
        return v



class UserResetPassword(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=50)

    @field_validator("password")
    def password_complexity(cls, v: str):
        if not any(char.isdigit() for char in v):
            raise ValueError("Password must contain at least one digit")
        if not any(char.isupper() for char in v):
            raise ValueError("Password must contain at least one uppercase letter")
        if not any(char.islower() for char in v):
            raise ValueError("Password must contain at least one lowercase letter")
        return v


class UserQuickResetPassword(BaseModel):
    old_password: str = Field(..., min_length=8, max_length=50)
    new_password: str = Field(..., min_length=8, max_length=50)

    @field_validator("new_password", "old_password")
    def password_complexity(cls, v: str):
        if not any(char.isdigit() for char in v):
            raise ValueError("Password must contain at least one digit")
        if not any(char.islower() for char in v):
            raise ValueError("Password must contain at least one lowercase letter")
        return v


class UserStatusUpdate(BaseModel):
    new_status: str


class UserLastLoginUpdate(BaseModel):
    last_login_at: datetime
    last_login_ip: str
