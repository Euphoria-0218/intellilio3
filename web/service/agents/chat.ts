import { AxiosProgressEvent } from 'axios';
import { ApiService } from "../base/api"
import { Message } from '@/models/messages';

import { getAccessToken } from '@/utils/token';
import { processStream } from '../base/utils';

interface FeedbackParams {
    message_id: string;
    rating: "like" | "dislike" | null;
    content?: string;
    app_id: string;
    app_type: string;
}

interface FeedbackResponse {
    result: string;
}

interface SuggestedQuestionsResponse {
    result: string; 
    data: string[];
}

interface SuggestedQuestionsParams {
    message_id: string;
    app_id: string;
    app_type: string;
    signal?: AbortSignal;
}

interface StopResponseParams {
    task_id: string;
    app_id: string;
    app_type: string;
}

interface StopResponseResult {
    result: string;
}

interface FileUploadResponse {
    id: string;
    name: string;
    size: number;
    extension: string;
    mime_type: string;
    created_by: string;
    created_at: number;
}

interface HistoryMessageParams {
    app_id: string;
    conversation_id: string;
    app_type: string;
    first_id?: string;
    limit?: number;
}

interface HistoryMessagesResponseData {
    data: Message[];
    limit: number;
    has_more: boolean; 
}

// 发送消息反馈
async function sendMessageFeedback(params: FeedbackParams): Promise<FeedbackResponse> {
    const apiUrl = `/agents/chat/messages/${params.message_id}/feedbacks`;
    
    return await ApiService.post<FeedbackResponse>(apiUrl, null, {
        params: {
            rating: params.rating,
            content: params.content || '',
            app_id: params.app_id,
            app_type: params.app_type
        }
    });
}

// 获取推荐问题
async function getSuggestedQuestions(params: SuggestedQuestionsParams): Promise<SuggestedQuestionsResponse> {
    const apiUrl = `/agents/chat/messages/${params.message_id}/suggested`;
    
    return await ApiService.get<SuggestedQuestionsResponse>(apiUrl, {
        params: {
            app_id: params.app_id,
            app_type: params.app_type
        },
        signal: params.signal
    });
}

// 停止聊天响应
async function stopChatResponse(params: StopResponseParams): Promise<StopResponseResult> {
    const apiUrl = `/agents/chat/chat/${params.task_id}/stop`;
    
    return await ApiService.post<StopResponseResult>(apiUrl, null, {
        params: {
            app_id: params.app_id,
            app_type: params.app_type
        }
    });
}

// 上传文件
async function uploadFile(
    file: File,
    app_id: string,
    app_type: string,
    onProgress?: (progressEvent: { loaded: number; total: number }) => void
): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    return await ApiService.upload<FileUploadResponse>('/agents/chat/files/upload', formData, {
        params: {
            app_id: app_id,
            app_type: app_type
        },
        onUploadProgress: (progressEvent: AxiosProgressEvent) => {
            const total = progressEvent.total ?? 0;
            if (onProgress && total > 0) {
                onProgress({
                    loaded: progressEvent.loaded,
                    total: total
                });
            }
        }
    });
}

// 获取历史消息
async function getHistoryMessages(params: HistoryMessageParams): Promise<HistoryMessagesResponseData> {
    const apiUrl = `/agents/chat/messages`;
    
    return await ApiService.get<HistoryMessagesResponseData>(apiUrl, {
        params: {
            app_id: params.app_id,
            conversation_id: params.conversation_id,
            first_id: params.first_id || '',
            limit: params.limit || 100,
            app_type: params.app_type
        }
    });
}

// Agent流式会话 - 使用原生fetch处理流式响应
async function chatStream({ body, app_type, onMessage, onError, onComplete ,signal }: {
    body: any,
    app_type: string,
    onMessage: (data: any) => void,
    onError?: (err: Error) => void,
    onComplete?: () => void,
    signal?: AbortSignal,
}) {
    const token = getAccessToken();
    const url = `${process.env.NEXT_PUBLIC_BASE_CONSOLE_URL}/agents/chat/chat?app_type=${app_type}`;
    const resp = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'text/event-stream',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body),
        signal: signal
    });
    if (!resp.body) throw new Error('No response body');
    const reader = resp.body.getReader();
    await processStream(reader, { onMessage, onError, onComplete });
}

export { 
    chatStream,
    sendMessageFeedback,
    getSuggestedQuestions,
    stopChatResponse,
    uploadFile,
    getHistoryMessages
};