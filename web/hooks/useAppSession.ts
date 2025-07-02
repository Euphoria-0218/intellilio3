'use client'
import { useState, useCallback } from 'react';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import { App } from '@/models/apps';
import { UserAppResponse } from '@/models/userapp';
import { Conversation } from '@/models/conversations';
import { Message } from '@/models/messages';
import { getAppByID } from '@/service/apps/apps';
import { UserAppsService } from '@/service/userapps/userapps';
import { getConversation, renameConversation } from '@/service/conversations/conversations';
import { getHistoryMessages } from '@/service/agents/chat';
import { agentGetHistoryMessages } from '@/service/agents/agent';
import { getConvIdFromSession, setConvIdToSession } from '@/utils/convs';
import toast from 'react-hot-toast';

interface UseAppSessionResult {
    // 当前应用信息
    currentAppId: string;
    currentAppType: string;
    currentAppMode: string;
     currentApp: App | UserAppResponse | null;
    currentConversation: Conversation | null;
    setCurrentConversation: (conversation: Conversation) => void;
    // 状态
    error: string | null;
    reParams: string;
    // 操作方法
    initializeApp: () => Promise<void>;
    loadConversationMessages: (
        conversationId?: string, 
        appId?: string, 
        appType?: string, 
        appMode?: string,
    ) => Promise<void>;
    resetState: () => void;
    handleRenameConversation: (newName: string) => Promise<void>;
}

interface SessionError extends Error {
    code?: string;
    retryable?: boolean;
}

export const useAppSession = ( 
    setLoading: (loading: boolean) => void,
    setMessages: (messages: Message[]) => void,
    onAutoScroll?: () => void
): UseAppSessionResult => {
    const params = useParams();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // 从路由获取当前 appId 和确定 appType
    const currentAppId = params?.appid as string || '';
    const currentAppType = pathname.includes('/home/userchat/') || pathname.includes('/v2/userchat/') ? 'user' : 'local';

    const currentAppMode = pathname.includes('/home/chat/') || pathname.includes('/v2/chat/') ? 'chat' : pathname.includes('/home/userchat/') || pathname.includes('/v2/userchat/') ? 'userchat' : 'agent';

    // 使用 useSearchParams 获取查询参数，确保能检测到变化
    const reParams = searchParams.get('re') || '0';

    const [currentApp, setCurrentApp] = useState<App | UserAppResponse | null>(null);
    const [currentConversation, setCurrentConversation] = useState<Conversation>( {
        id: '',
        name: '新的对话',
        app_id: '',
        app_type: '',
        app_mode: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        app_icon: '',
        pinned: false,
    });



    // 状态
    const [error, setError] = useState<string | null>(null);









    // 重置状态
    const resetState = useCallback(() => {
        setCurrentApp(null);
        setCurrentConversation({
            id: '',
            name: '新的对话',
            app_id: '',
            app_type: '',
            app_mode: '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            app_icon: '',
            pinned: false,
        });
        setError(null);
        setMessages([]);
    }, [setMessages]);



    // 错误处理函数
    const handleError = useCallback((error: unknown, context: string): SessionError => {
        let sessionError: SessionError;
        
        if (error instanceof Error) {
            if (error.name === 'AbortError') {
                sessionError = new Error('操作已取消') as SessionError;
                sessionError.code = 'ABORTED';
                sessionError.retryable = false;
            } else if (error.message.includes('404') || error.message.includes('不存在')) {
                sessionError = new Error('应用不存在') as SessionError;
                sessionError.code = 'NOT_FOUND';
                sessionError.retryable = false;
            } else if (error.message.includes('网络') || error.message.includes('Network')) {
                sessionError = new Error('网络连接异常') as SessionError;
                sessionError.code = 'NETWORK_ERROR';
                sessionError.retryable = true;
            } else {
                sessionError = error as SessionError;
                sessionError.retryable = true;
            }
        } else {
            sessionError = new Error(`${context}失败`) as SessionError;
            sessionError.retryable = true;
        }
        
        return sessionError;
    }, []);

    
    
    
    // 加载应用信息
    const loadApp = useCallback(async (): Promise<App | UserAppResponse | null> => {
        if (!currentAppId || !currentAppType) {
            throw new Error('缺少应用ID或类型信息');
        }

        try {
            if (currentAppType === 'user') {
                const appRes = await UserAppsService.getUserApp(currentAppId);
                if (!appRes) {
                    throw new Error('用户应用不存在');
                }
                return appRes;
            } else {
                const appRes = await getAppByID(currentAppId);
                if (!appRes?.data) {
                    throw new Error('应用不存在');
                }
                return appRes.data;
            }
        } catch (error) {
            throw handleError(error, '获取应用信息');
        }
    }, [currentAppId, currentAppType, handleError]);

    
    
    
    // 加载会话信息
    const loadConversation = useCallback(async (conversationId: string): Promise<Conversation | null> => {
        if (!conversationId.trim()) return null;
        
        try {
            const conversation = await getConversation(conversationId);
            return conversation;
        } catch {
            return null;
        }
    }, []);



    // 加载会话消息
    const loadConversationMessages = useCallback(async (
        conversationId?: string, 
        appId?: string, 
        appType?: string, 
        appMode?: string,
    ) => {
        const finalAppId = appId || currentAppId;
        const finalAppType = appType || currentAppType;
        
        if (!finalAppId || !finalAppType) {
            return;
        }

        const convId = conversationId || getConvIdFromSession(finalAppId, finalAppType);
        
        if (!convId) {
            setMessages([]);
            return;
        }

        try {
            // 加载会话信息
            const conversation = await loadConversation(convId);
            if (conversation) {
                setCurrentConversation(conversation);
            } else {
                // 如果会话不存在，清理session中的记录
                setConvIdToSession(finalAppId, finalAppType, null);
            }

            // 根据应用模式加载消息
            const loadMessages = appMode === 'agent' ? agentGetHistoryMessages : getHistoryMessages;
            
            const messagesRes = await loadMessages({
                app_id: finalAppId,
                conversation_id: convId,
                app_type: finalAppType
            });
            
            if (messagesRes?.data && Array.isArray(messagesRes.data)) {
                setMessages(messagesRes.data);
            } else {
                setMessages([]);
            }
            
        } catch {
            // 加载失败时清理相关状态
            setConvIdToSession(finalAppId, finalAppType, null);
            setMessages([]);
        }
    }, [currentAppId, currentAppType, loadConversation, setCurrentConversation, setMessages]);



    // 初始化应用
    const initializeApp = useCallback(async () => {
        if (!currentAppId) {
            return;
        }
        
        setLoading(true);
        setError(null);
        
        try {
            // 1. 加载应用信息
            const app = await loadApp();
            if (!app) {
                throw new Error('应用加载失败');
            }

            // 2. 设置应用信息
            setCurrentApp(app);
            
            // 3. 加载会话消息（如果存在）
            const convId = getConvIdFromSession(currentAppId, currentAppType) || '';
            await loadConversationMessages(convId, currentAppId, currentAppType, app.mode);
            onAutoScroll?.();

        } catch (error) {
            const sessionError = handleError(error, '初始化应用');
            setError(sessionError.message);
        } finally {
                setLoading(false);
        }
    }, [currentAppId, setLoading, loadApp, setCurrentApp, currentAppType, loadConversationMessages, onAutoScroll, handleError]);



    const handleRenameConversation = useCallback(async (newName: string) => {

        try {
            const conversationId = currentConversation.id;
            if (newName.trim() === '') {
                throw new Error('会话名称不能为空');
            }

            if (currentConversation.name === newName) {
                return;
            }
            
            if (conversationId) {
                await renameConversation(conversationId, newName)
            }

            setCurrentConversation({
                ...currentConversation,
                name: newName,
            });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : '重命名会话失败');
        }
    }, [currentConversation]);



    return {
        currentApp,
        currentAppId,
        currentAppType,
        currentAppMode,
        currentConversation,
        setCurrentConversation,
        error,
        reParams,
        initializeApp,
        loadConversationMessages,
        resetState,
        handleRenameConversation,
    };
}; 