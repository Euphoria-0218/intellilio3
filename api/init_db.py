from app.db import init_db, get_db_context

def init() -> None:
    with get_db_context() as session:
        init_db(session)


init()
