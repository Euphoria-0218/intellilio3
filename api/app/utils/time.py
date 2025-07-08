from datetime import datetime, timezone


def utc_now_datetime():
    """返回UTC时间"""
    return datetime.now(timezone.utc)
