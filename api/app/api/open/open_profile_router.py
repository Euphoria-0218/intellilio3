from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.db import SessionDep
from app.crud.profile import ProfileManager
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

open_profile_router = APIRouter(prefix='/open/profiles', tags=["开放接口 用户信息接口"])

#对外开放接口
@open_profile_router.get("/user_info/{user_id}")
async def get_one_user_info(
    request: Request,
    user_id: str,
    session: SessionDep,
    apikey: str 
):

    try:
        if (apikey != settings.SERVER_APIKEY):
            raise HTTPException(status_code=401, detail="Invalid apikey")
        
        res = ProfileManager.get_one_user_info(session=session, user_id=user_id)
    
        return  res

    except Exception as e:
        logger.error("Get profile error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))

@open_profile_router.get("/personalized_info/{user_id}")
async def get_one_personalized_info(
    request: Request,
    user_id: str,
    session: SessionDep,
    apikey: str 
):

    try:
        if (apikey != settings.SERVER_APIKEY):
            raise HTTPException(status_code=401, detail="Invalid apikey")
        
        user_personalized_info = ProfileManager.get_one_personalized_info(session=session, user_id=user_id)
        # UUID转化成str
        res = {
            "user_id": user_id,
            "personalized_info": user_personalized_info,
        }
        
        return res

    except Exception as e:
        logger.error("Get profile error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))



@open_profile_router.post("/update/personalized_info/{user_id}")
async def upadate_one_personalized_info(
    request: Request,
    user_id: str,
    apikey: str ,  
    session: SessionDep,
    update_personalized_info: str,
):

    try:
        if (apikey != settings.SERVER_APIKEY):
            raise HTTPException(status_code=401, detail="Invalid apikey")
        
        ProfileManager.update_user_personalized_info(session=session, user_id=user_id, personalized_info=update_personalized_info)
        
        res = {
            "user_id": user_id,
            "update_personalized_info": update_personalized_info,
        }
        
        return  res

    except Exception as e:
        logger.error("Get profile error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))