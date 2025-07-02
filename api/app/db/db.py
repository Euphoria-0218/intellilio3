import logging
from typing import Annotated, Generator
from fastapi import Depends
from sqlmodel import Session, create_engine, select
from app.core.config import settings
from app.models.models import User, UserProfile, UserRole, SQLModel, UserStatus
from contextlib import contextmanager

from app.schemas.profile import UserInfo

logger = logging.getLogger(__name__)


DATABASE_URL = str(settings.SQLALCHEMY_DATABASE_URI)

engine = create_engine(DATABASE_URL)



def init_db(session: Session) -> None:
    # 开发时使用该函数进行建表
    SQLModel.metadata.create_all(engine)
    
    user = session.exec(
        select(User).where(User.email == settings.DEFAULT_USER_EMAIL)
    ).first()
    if not user:
        temp_admin_uesr = User.create_local_user(
            email=settings.DEFAULT_USER_EMAIL,
            name='admin',
            password=settings.DEFAULT_USER_PASSWORD,
            role=UserRole.ADMIN,
            status=UserStatus.ACTIVATE
        )
        session.add(temp_admin_uesr)
        session.commit()
        session.refresh(temp_admin_uesr)
        logger.info("Created user %s", temp_admin_uesr.email)
        
        user_profile = session.exec(
            select(UserProfile).where(UserProfile.user_id == temp_admin_uesr.id)
        ).first()
        if not user_profile:
            user_profile = UserProfile(
                user_id=temp_admin_uesr.id,
                user_info={
                    "description": None,
                    "grade": None,
                    "major": None,
                    "college": None
                },
                personalized_info=""
            )
            session.add(user_profile)
            session.commit()
            session.refresh(user_profile)
            logger.info("Created user profile %s", user_profile)
        
        return temp_admin_uesr
        

def get_db() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
    
@contextmanager
def get_db_context() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_db)]