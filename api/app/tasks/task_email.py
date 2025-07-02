# app/tasks/task_email.py
from app.core.email.email import generate_auth_token, generate_new_account_email, generate_reset_password_email, send_email
from .celery_app import celery_app



@celery_app.task
def send_new_account_email_task(email_to: str, user_name: str):
    email_token = generate_auth_token(email_to)
    email_data = generate_new_account_email(email_to, user_name,email_token)
    send_email(email_to=email_to, subject=email_data.subject, html_content=email_data.html_content)
    return {"message": "注册成功，请在邮箱中激活"}




@celery_app.task
def send_reset_password_email_task(email_to: str):
    email_token = generate_auth_token(email_to)
    email_data = generate_reset_password_email(email_to=email_to, email=email_to, token=email_token)
    send_email(email_to=email_to, subject=email_data.subject, html_content=email_data.html_content)
    return {"message": "重置成功，请在邮箱中确认"}


