from app.core.apps.BaseApp import BaseApp
from app.schemas.dify import LocalFile, RemoteFile
from app.core.config import settings
from typing import List
import httpx
import logging
import time
import json


BASE_URL = settings.SERVER_PLATFORM_CONSOLE_URL
SORTED_BY_TYPE = ["created_at", "-created_at", "updated_at", "-updated_at"]


def sort_ans(data: list, sorted_by: str):
    if sorted_by == SORTED_BY_TYPE[0]:
        return sorted(data, key=lambda x: x["created_at"], reverse=False)
    else:
        if sorted_by == SORTED_BY_TYPE[1]:
            return sorted(data, key=lambda x: x["created_at"], reverse=True)
        else:
            if sorted_by == SORTED_BY_TYPE[2]:
                return sorted(data, key=lambda x: x["updated_at"], reverse=False)
            else:
                if sorted_by == SORTED_BY_TYPE[3]:
                    return sorted(data, key=lambda x: x["updated_at"], reverse=True)


class ChatApp(BaseApp):
    async def create_session(
        self,
        query: str,
        inputs: dict,
        response_mode: str,
        conversation_id: str,
        user: str,
        files: List[RemoteFile | LocalFile],
        auto_generate_name: bool,
    ):
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
            }
            url = f"{BASE_URL}/chat-messages"
            data = {
                "query": query,
                "inputs": inputs,
                "response_mode": response_mode,
                "conversation_id": conversation_id,
                "user": user,
                "files": [dict(file) for file in files],
                "auto_generate_name": auto_generate_name,
            }
            logging.info("正在创建会话")
            async with httpx.AsyncClient() as client:
                async with client.stream(
                    "POST",
                    url,
                    headers=headers,
                    json=data,
                    timeout=30.0,
                    follow_redirects=True,
                ) as response:
                    if not response.is_success:
                        error_msg = await self.parse_error(response)
                        logging.error(
                            "创建会话失败",
                        )
                        raise Exception(
                            f"请求失败: {response.status_code} - {error_msg}"
                        )
                    else:
                        if response_mode == "streaming":
                            async for line in response.aiter_lines():
                                line = line.strip()
                                if not line:
                                    continue
                                if line == "[DONE]":
                                    break
                                try:
                                    event_data = json.loads(line.lstrip("data: "))
                                    if event_data["event"] in [
                                                            "workflow_started",
                                                            "message",
                                                            "workflow_finished",
                                                            "message_file",
                                                            "message_replace",
                                                            "message_end",
                                                            "ping",
                                                            "error"
                                                            ]:
                                        yield event_data
                                except json.JSONDecodeError:
                                    logging.warning(
                                        "收到无效 JSON 数据"
                                    )
                                    continue
                        else:
                            result = await response.json()
                            yield result

        except Exception as e:
            raise e

    async def parse_error(self, response):
        try:
            # 对于流式响应，需要先读取内容
            if hasattr(response, 'aread'):
                content = await response.aread()
                try:
                    error_body = json.loads(content.decode('utf-8'))
                    return json.dumps(error_body)
                except json.JSONDecodeError:
                    return content.decode('utf-8')
            else:
                # 对于普通响应
                try:
                    error_body = response.json()
                    return json.dumps(error_body)
                except json.JSONDecodeError:
                    return await response.atext()
        except Exception as e:
            return f"解析错误响应失败: {str(e)}"

    async def updata_file(self, file, user: str):
        try:
            files = {"file": file}
            data = {"user": user}

            # 记录文件上传请求的详细信息
            headers = {"Authorization": f"Bearer {self.api_key}"}
            url = f"{BASE_URL}/files/upload"
            logging.info("正在上传文件")

            # 发送上传请求
            async with httpx.AsyncClient() as client:
                response = await client.post(url, headers=headers, files=files, data=data)

                if not response.is_success:
                    try:
                        error_data = response.json()
                        error_code = error_data.get("code")
                        error_message = error_data.get("message")
                    except:
                        error_code = "unknown_error"
                        error_message = await response.text()
                    
                    error_mapping = {
                        "no_file_uploaded": "必须提供文件",
                        "too_many_files": "目前只接受一个文件",
                        "unsupported_preview": "该文件不支持预览",
                        "unsupported_estimate": "该文件不支持估算",
                        "file_too_large": "文件太大",
                        "unsupported_file_type": "不支持的扩展名，当前只接受文档类文件",
                        "s3_connection_failed": "无法连接到 S3 服务",
                        "s3_permission_denied": "无权限上传文件到 S3",
                        "s3_file_too_large": "文件超出 S3 大小限制",
                    }
                    error_msg = error_mapping.get(error_code, f"未知错误: {error_message}")
                    logging.error("文件上传失败")
                    raise Exception(
                        f"文件上传失败: {response.status_code} {response.reason_phrase}: {error_msg}"
                    )

                result = response.json()
                logging.info("文件上传成功")
                return result

        except Exception as error:
            try:
                return {"msg": error_code, "code": response.status_code}
            except:
                return {"msg": str(error), "code": getattr(response, 'status_code', 500)}

    async def stop_responding(self, task_id: str, user: str):
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
            }
            data = {"user": user}
            url = f"{BASE_URL}/chat-messages/{task_id}/stop"
            logging.info("正在停止会话")
            
            async with httpx.AsyncClient() as client:
                response = await client.post(url, headers=headers, json=data)
                result = response.json()
                logging.info("成功停止会话", extra={"result": result["result"]})
                return result
        except Exception as e:
            logging.error("停止会话时出错:%s", e)
            raise

    async def feedback_message(self, message_id: str, rating: str, user: str, content: str):
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
            }
            url = f"{BASE_URL}/messages/{message_id}/feedbacks"
            data = {"rating": rating, "user": user, "content": content}
            logging.info("正在反馈消息")
            
            async with httpx.AsyncClient() as client:
                response = await client.post(url, headers=headers, json=data)
                result = response.json()
                logging.info("成功反馈消息")
                return result
        except Exception as e:
            logging.error("反馈消息时出错:%s", e)
            raise

    async def get_next_suggest_question(self, message_id: str, user: str):
        try:
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
            }
            url = f"{BASE_URL}/messages/{message_id}/suggested?user={user}"
            logging.info("正在获取建议问题")
            
            async with httpx.AsyncClient() as client:
                response = await client.get(url, headers=headers)
                result = response.json()
                logging.info("成功获取建议问题")
                return result
        except Exception as e:
            logging.error("获取建议问题时出错:%s", e)
            raise

    async def get_history_messages(
        self, conversation_id: str, user_id: str, first_id: str = "", limit: int = 20
    ):
        try:
            headers = {"Authorization": f"Bearer {self.api_key}"}
            

            url = f"{BASE_URL}/messages?user={user_id}&conversation_id={conversation_id}&first_id={first_id}&limit={limit}"
            
            logging.info("正在获取历史会话")
            
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(url, headers=headers)
                
                if not response.is_success:
                    error_msg = await self.parse_error(response)
                    logging.error(f"获取历史会话失败: {response.status_code} - {error_msg}")
                    raise Exception(f"获取历史会话失败: {response.status_code} - {error_msg}")

                result = response.json()
                
                logging.info("成功获得历史会话", extra={
                    "message_count": len(result.get("data", [])),
                    "has_more": result.get("has_more", False)
                })
                
                return result
                
        except Exception as e:
            logging.error("获取历史会话时出错:%s", e)
            raise

