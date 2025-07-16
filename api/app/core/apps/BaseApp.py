from uuid import UUID
from app.models.models import App
from sqlmodel import Session, select
from app.schemas.error import DBError, NotFoundError


def config_app_api_key(app_id: UUID, session: Session):
    try:
        app_config = session.exec(select(App).where(App.id == app_id)).first()
        if not app_config:
            raise NotFoundError("App configuration not found")
        return app_config.api_key
    except NotFoundError as e:
        raise e
    except Exception as e:
        raise DBError(f"Failed to retrieve app API key: {str(e)}")


class BaseApp(object):
    def __init__(self, api_key: str):
        self.api_key = api_key
        pass

    async def create_session(self):
        pass

    async def updata_file(self):
        pass

    async def stop_responding(self):
        pass

    async def feedback_message(self):
        pass

    async def get_next_suggest_question(self):
        pass

    async def get_history_sessions(self):
        pass

    async def get_session_list(self):
        pass

    async def delete_session(self):
        pass

    async def rename_session(self):
        pass

    async def speech_to_text(self):
        pass

    async def text_to_speech(self):
        pass

    async def get_app_informations(self):
        pass

    async def get_app_parameters(self):
        pass

    async def get_app_meta_informations(self):
        pass
