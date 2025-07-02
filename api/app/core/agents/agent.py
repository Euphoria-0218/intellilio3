from concurrent.futures import ThreadPoolExecutor, as_completed
import os
import base64

import tqdm
import cv2
import numpy as np
from PIL import Image
from io import BytesIO
from typing import Optional, Union, List, Dict, Generator
from openai import OpenAI

class SimpleAgent:
    def __init__(
        self,
        api_key: str,
        model: str = "qwen-vl-plus",
        system_prompt: str = "You are a helpful AI assistant.",
        max_tokens: int = 2048,
        temperature: float = 0.3,
        api_base: str = "https://dashscope.aliyuncs.com/compatible-mode/v1",
        timeout: int = 60,
        memory_mode: bool = True
    ):
        """
        初始化视频理解AI助手
        
        参数:
            api_key: DashScope API密钥
            model: 模型名称(默认"qwen-vl-plus")
            system_prompt: 系统提示语
            max_tokens: 生成的最大token数
            temperature: 生成温度(0-1)
            api_base: API基础地址
            timeout: 请求超时时间(秒)
            memory_mode: 是否记忆对话历史
        """
        self.client = OpenAI(
            api_key=api_key,
            base_url=api_base
        )
        self.model = model
        self.system_prompt = system_prompt
        self.max_tokens = max_tokens
        self.temperature = temperature
        self.timeout = timeout
        self.memory_mode = memory_mode
        self.conversation_history = [
            {"role": "system", "content": system_prompt}
        ] if memory_mode else []

    def add_user_message(
        self,
        message: str,
        image_path: Optional[Union[str, List[str]]] = None,
        image_url: Optional[Union[str, List[str]]] = None,
        video_path: Optional[str] = None,
        frames_per_second: int = 1,
        jpeg_quality: int = 75,
        max_frames: int = 30,
        media_detail: str = "auto"
    ) -> None:
        """
        添加用户消息（支持视频自动抽帧）
        
        参数:
            message: 文本消息
            image_path: 本地图片路径/列表
            image_url: 网络图片URL/列表
            video_path: 视频文件路径
            frames_per_second: 抽帧频率(帧/秒)
            jpeg_quality: 压缩质量(1-100)
            max_frames: 最大抽帧数
            media_detail: 媒体细节级别(auto/low/high)
        """
        content = [{"type": "text", "text": message}]

        # 处理视频文件
        if video_path and os.path.exists(video_path):
            frame_urls = self._extract_video_frames(
                video_path,
                frames_per_second,
                jpeg_quality,
                max_frames
            )
            if frame_urls:
                content.append({
                    "type": "video",
                    "video": frame_urls
                })

        # 处理本地图片
        if image_path:
            if isinstance(image_path, str):
                image_path = [image_path]
            for path in image_path:
                if os.path.exists(path):
                    base64_img = self._encode_image(path, jpeg_quality)
                    content.append({
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{base64_img}",
                            "detail": media_detail
                        }
                    })

        # 处理网络图片
        if image_url:
            if isinstance(image_url, str):
                image_url = [image_url]
            for url in image_url:
                content.append({
                    "type": "image_url",
                    "image_url": {
                        "url": url,
                        "detail": media_detail
                    }
                })

        # 添加到对话历史
        if self.memory_mode:
            self.conversation_history.append({"role": "user", "content": content})
        else:
            self.current_message = {"role": "user", "content": content}

    def _extract_video_frames(
        self,
        video_path: str,
        frames_per_second: int,
        jpeg_quality: int,
        max_frames: int
    ) -> List[str]:
        """从视频中提取关键帧并压缩"""
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            print(f"Error: Could not open video {video_path}")
            return []

        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        duration = total_frames / fps
        frame_interval = max(1, int(round(fps / frames_per_second)))
        target_frames = min(int(duration * frames_per_second), max_frames)

        print(f"Extracting {target_frames} frames from {duration:.2f}s video")

        frame_urls = []
        for i in range(0, total_frames, frame_interval):
            if len(frame_urls) >= target_frames:
                break

            cap.set(cv2.CAP_PROP_POS_FRAMES, i)
            ret, frame = cap.read()
            if ret:
                # 压缩图片
                img_pil = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                buffered = BytesIO()
                img_pil.save(buffered, format="JPEG", quality=jpeg_quality)
                img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
                frame_urls.append(f"data:image/jpeg;base64,{img_str}")

        cap.release()
        return frame_urls

    def _encode_image(self, image_path: str, quality: int = 75) -> str:
        """编码图片并压缩"""
        with Image.open(image_path) as img:
            if img.mode != 'RGB':
                img = img.convert('RGB')
            buffered = BytesIO()
            img.save(buffered, format="JPEG", quality=quality)
            return base64.b64encode(buffered.getvalue()).decode('utf-8')

    def generate_response(self, stream: bool = False) -> Union[str, Generator[str, None, None]]:
        """生成AI响应"""
        try:
            messages = self._build_messages()
            
            if stream:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    max_tokens=self.max_tokens,
                    temperature=self.temperature,
                    stream=True,
                    timeout=self.timeout,
                )
                return self._handle_stream_response(response)
            else:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    max_tokens=self.max_tokens,
                    temperature=self.temperature,
                    timeout=self.timeout,
                )
                ai_message = response.choices[0].message.content
                if self.memory_mode:
                    self.conversation_history.append({
                        "role": "assistant",
                        "content": ai_message
                    })
                return ai_message
        except Exception as e:
            print(f"API Error: {e}")
            return None

    def _build_messages(self) -> List[Dict]:
        """构建请求消息"""
        if self.memory_mode:
            return self.conversation_history
        else:
            messages = []
            if self.system_prompt:
                messages.append({"role": "system", "content": self.system_prompt})
            messages.append(self.current_message)
            return messages

    def _handle_stream_response(self, response) -> Generator[str, None, None]:
        """处理流式响应"""
        full_response = []
        for chunk in response:
            if chunk.choices[0].delta.content:
                content = chunk.choices[0].delta.content
                full_response.append(content)
                yield content
        
        if full_response and self.memory_mode:
            self.conversation_history.append({
                "role": "assistant",
                "content": "".join(full_response)
            })

    def clear_conversation(self) -> None:
        """清除对话历史"""
        if self.memory_mode:
            self.conversation_history = [
                {"role": "system", "content": self.system_prompt}
            ]
        else:
            self.current_message = None

    def update_system_prompt(self, new_prompt: str) -> None:
        """更新系统提示词"""
        self.system_prompt = new_prompt
        if self.memory_mode:
            if self.conversation_history and self.conversation_history[0]["role"] == "system":
                self.conversation_history[0]["content"] = new_prompt
            else:
                self.conversation_history.insert(0, {"role": "system", "content": new_prompt})

    def set_memory_mode(self, enabled: bool) -> None:
        """设置记忆模式"""
        self.memory_mode = enabled
        if enabled and not self.conversation_history:
            self.conversation_history = [{"role": "system", "content": self.system_prompt}]
        elif not enabled:
            self.conversation_history = []





class AgentPool:
    def __init__(self, agents: List[SimpleAgent]):
        """
        极简Agent池
        
        参数:
            agents (List[SimpleAgent]): 初始Agent列表（每个Agent应已包含消息）
    """
        self.agents = agents.copy()

    def add_agent(self, agent: SimpleAgent) -> None:
        """添加Agent"""
        self.agents.append(agent)

    def remove_agent(self, agent: SimpleAgent) -> None:
        """移除Agent"""
        if agent in self.agents:
            self.agents.remove(agent)

    def run(self, show_progress: bool = True) -> List[str]:
        """
        并行执行所有Agent的generate_response()
        
        返回:
            所有Agent的结果列表（按Agent添加顺序）
        """
        with ThreadPoolExecutor(max_workers=3) as executor:
            futures = {executor.submit(agent.generate_response): agent 
                    for agent in self.agents}
            
            # 保持原始顺序的结果
            results = [None] * len(self.agents)
            agent_list = list(self.agents)
            
            with tqdm(total=len(futures), disable=not show_progress) as pbar:
                for future in as_completed(futures):
                    agent = futures[future]
                    idx = agent_list.index(agent)
                    results[idx] = future.result()
                    pbar.update(1)
            
            return results
        
        
        
        