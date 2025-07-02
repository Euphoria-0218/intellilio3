from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class UserCreate(BaseModel):
    identity_id: str
    name: str
    role: str
    status: str


class UserStatusUpdate(BaseModel):
    new_status: str


class UserLastLoginUpdate(BaseModel):
    last_login_at: datetime
    last_login_ip: str
