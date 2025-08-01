from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse
from app.db import SessionDep
import os
from app.core.config import settings
import time
from app.crud.file import FileManager
from app.core.auth.token import UserPayloadDep
import logging
from app.models.models import File as FileModel
from fastapi import UploadFile, File
import os
from app.core.limiter import limiter
from app.utils.file import generate_signed_url, get_upload_file_path, verify_signature
from app.schemas.error import (
    ConflictError,
    DBError,
    InputValidationError,
    NotFoundError,
    ValidationError,
)
from app.schemas.response import (
    ResponseModel,
    NotFoundErrorModel,
    DBErrorModel,
    ValidationErrorModel,
)

logger = logging.getLogger(__name__)

files_router = APIRouter(tags=["files"])


# 配置项
CACHE_FOLDER = settings.FILE_SYSTEM_LOCAL_PATH
SECRET_KEY = settings.SERVER_SECRET_KEY

APP_ICON_PATH = settings.APP_ICON_PATH
MAX_FILE_SIZE = 10 * 1024 * 1024  # 50MB
ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/png",
    "application/pdf",
    "text/plain",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


@files_router.get("/files/{id}")
async def get_file_by_id(
    request: Request,
    id: str,
    session: SessionDep,
    payload: UserPayloadDep,
):
    try:
        file = FileManager.get_file_by_id(session, id)
        if file:
            return ResponseModel.success(
                data={
                    "id": file.id,
                    "name": file.name,
                    "size": file.size,
                    "extension": file.extension,
                    "mime_type": file.mime_type,
                    "created_by": file.created_by,
                    "created_at": file.created_at,
                    "url": generate_signed_url(file.id),
                },
                msg="文件获取成功",
            ).model_dump()
        else:
            raise NotFoundError("文件不存在")
    except NotFoundError as e:
        logger.error("File not found: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except DBErrorModel as e:
        logger.error("Database error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error("error: %s", e)
        return ResponseModel.error(msg="服务器内部错误", code=500)


@files_router.post("/files/upload")
@limiter.limit("15/minute")
async def upload_file(
    request: Request,
    session: SessionDep,
    payload: UserPayloadDep,
    file: UploadFile = File(...),
):
    try:
        # Validate file size
        if file.size > MAX_FILE_SIZE:
            raise ValidationError(
                f"File too large. Max size: {MAX_FILE_SIZE//(1024*1024)}MB"
            )

        # Validate file type
        if file.content_type not in ALLOWED_MIME_TYPES:
            raise ValidationError(
                f"Unsupported file type. Allowed types: {', '.join(ALLOWED_MIME_TYPES)}"
            )

        # Get file metadata
        file_name = file.filename
        file_size = file.size
        file_extension = os.path.splitext(file_name)[-1].lower()
        mime_type = file.content_type

        # Create file record in database
        db_file = FileModel(
            source="local",
            name=file_name,
            size=file_size,
            extension=file_extension,
            mime_type=mime_type,
            created_by=payload["id"],
        )

        # Save file to disk
        file_path = get_upload_file_path(str(db_file.id), db_file.extension)
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

        if FileManager.add_file(session=session, file=db_file):
            return ResponseModel.success(
                data={
                    "id": str(db_file.id),
                    "name": db_file.name,
                    "size": db_file.size,
                    "extension": db_file.extension,
                    "mime_type": db_file.mime_type,
                    "created_by": db_file.created_by,
                    "created_at": db_file.created_at,
                    "url": generate_signed_url(db_file.id),
                },
                msg="文件上传成功",
            ).model_dump()
        else:
            # Clean up the saved file if DB operation failed
            if file_path.exists():
                file_path.unlink()
            raise ConflictError("Failed to save file metadata")

    except ConflictError as e:
        logger.error("Conflict error: %s", e)
        ResponseModel.error(msg=str(e), code=200)
    except ValidationError as e:
        logger.error("Validation error: %s", e)
        return ValidationErrorModel(msg=str(e))
    except DBError as e:
        logger.error("Database error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        session.rollback()
        logger.error("File upload error: %s", e, exc_info=True)
        return ResponseModel.error(msg="服务器内部错误", code=500)
    finally:
        await file.close()


@files_router.get("/files/content/{file_id}")
@limiter.limit("5/minute")
async def get_file_content(
    request: Request, file_id: str, session: SessionDep, expiry: int, signature: str
):
    try:
        if expiry and signature:
            current_timestamp = int(time.time())
            if expiry < current_timestamp and expiry != 0:
                raise InputValidationError("URL has expired")

            if not verify_signature(file_id, signature, expiry):
                raise InputValidationError("Invalid signature")

        file_record = FileManager.get_file_by_id(session, file_id)
        if not file_record:
            raise NotFoundError("File not found")
        file_path = get_upload_file_path(file_id, file_record.extension)
        if not os.path.exists(file_path):
            raise NotFoundError("File content not found")
        return FileResponse(
            path=file_path, filename=file_record.name, media_type=file_record.mime_type
        )
    except NotFoundError as e:
        logger.error("File not found: %s", e)
        return NotFoundErrorModel(msg=str(e))
    except InputValidationError as e:
        logger.error("Input validation error: %s", e)
        return ValidationErrorModel(msg=str(e))
    except DBError as e:
        logger.error("Database error: %s", e)
        return DBErrorModel(msg=str(e))
    except Exception as e:
        logger.error("File download error: %s", e, exc_info=True)
        return ResponseModel.error(msg="服务器内部错误", code=500)
