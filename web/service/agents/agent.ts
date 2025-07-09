// agent.ts - Agent相关API接口
import { ApiService } from '../base/api';
import { getAccessToken } from '@/utils/token';
import { processStream } from '../base/utils';

const AGENT_API_PREFIX = '/agents/agent';

export interface AgentChatBody {
    app_id: string;
    query: string;
    inputs?: Record<string, any>;
    response_mode?: string;
    conversation_id?: string;
    files?: Array<any>; // RemoteFile | LocalFile 类型可根据具体实现细化
    auto_generate_name?: boolean;
}

interface AgentUploadFileResponse {
    id: string;
    name: string;
    size: number;
    extension: string;
    mime_type: string;
    created_by: string;
    created_at: number;
}

interface AgentStopResponseResult {
    result: string;
}

interface AgentFeedbackResponse {
    result: string;
}

interface AgentSuggestedQuestionsResponse {
    result: string;
    data: string[];
}

interface AgentHistoryMessagesResponse {
    data: any[];
    limit: number;
    has_more: boolean;
}

// Agent流式会话 - 使用原生fetch处理流式响应
export async function agentChat({ body, app_type, onMessage, onError, onComplete ,signal }: {
    body: AgentChatBody,
    app_type: string,
    onMessage: (data: any) => void,
    onError?: (err: Error) => void,
    onComplete?: () => void,
    signal?: AbortSignal,
    }) {
    const token = getAccessToken();
    const url = `${process.env.NEXT_PUBLIC_BASE_CONSOLE_URL}${AGENT_API_PREFIX}/chat?app_type=${app_type}`;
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

// 上传文件
export async function agentUploadFile({ app_id, file, app_type }: {
    app_id: string,
    file: File,
    app_type?: string,
}): Promise<AgentUploadFileResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    return await ApiService.upload<AgentUploadFileResponse>(`${AGENT_API_PREFIX}/files/upload`, formData, {
        params: { 
            app_id,
            app_type
        }
    });
}

// 停止会话
export async function agentStopResponding({ app_id, task_id, app_type }: {
    app_id: string,
    task_id: string,
    app_type?: string,
}): Promise<AgentStopResponseResult> {
    return await ApiService.post<AgentStopResponseResult>(`${AGENT_API_PREFIX}/chat/${task_id}/stop`, null, {
        params: { app_id, app_type }
    });
}

// 发送消息反馈
export async function agentFeedbackMessage({ app_id, message_id, rating, content, app_type }: {
    app_id: string,
    message_id: string,
    rating?: string,
    content?: string,
    app_type?: string,
}): Promise<AgentFeedbackResponse> {
    return await ApiService.post<AgentFeedbackResponse>(`${AGENT_API_PREFIX}/messages/${message_id}/feedbacks`, null, {
        params: { app_id, rating, content, app_type }
    });
}

// 获取推荐问题
export async function agentGetSuggestedQuestions({ app_id, message_id, app_type }: {
    app_id: string,
    message_id: string,
    app_type?: string,
}): Promise<AgentSuggestedQuestionsResponse> {
    return await ApiService.get<AgentSuggestedQuestionsResponse>(`${AGENT_API_PREFIX}/messages/${message_id}/suggested`, {
        params: { app_id, app_type }
    });
}

// 获取历史消息
export async function agentGetHistoryMessages({ app_id, conversation_id, first_id = '', limit = 50, app_type }: {
    app_id: string,
    conversation_id: string,
    first_id?: string,
    limit?: number,
    app_type?: string,
}): Promise<AgentHistoryMessagesResponse> {
    return await ApiService.get<AgentHistoryMessagesResponse>(`${AGENT_API_PREFIX}/messages`, {
        params: { app_id, conversation_id, first_id, limit, app_type }
    });
}
