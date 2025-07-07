'use client'
import { useState, useRef, useCallback, useEffect } from 'react';
import { Message, MessageFile, AgentThought } from '@/models/messages';
import { 
    agentChat, 
    agentGetSuggestedQuestions, 
    agentFeedbackMessage, 
    agentStopResponding,
    AgentChatBody 
} from '@/service/agents/agent';
import sanitizeInput from '@/utils/input';
import { useChatInput } from '@/context/chatinput';
import toast from 'react-hot-toast';
import { getConvIdFromSession, setConvIdToSession } from '@/utils/convs';
import { createConversation, updateConversationTime } from '@/service/conversations/conversations';
import { Conversation } from '@/models/conversations';

// TTS音频数据类型定义
export interface TTSAudio {
    task_id: string;
    message_id: string;
    audio: string;
    created_at: number;
}

interface UseAgentMessageProps {
    currentAppId: string;
    currentAppType: string;
    setCurrentConversation: (conversation: Conversation) => void;
    messages: Message[];
    setMessages: (messages: Message[] | ((prev: Message[]) => Message[])) => void;
    onAutoScroll?: () => void;
}

interface AgentError extends Error {
    code?: string;
    isNetworkError?: boolean;
}

export const useAgentMessage = ({
    currentAppType,
    currentAppId,
    setCurrentConversation,
    messages,
    setMessages,
    onAutoScroll
}: UseAgentMessageProps) => {
    // 状态
    const [messageLoading, setMessageLoading] = useState(false);
    const [nextSuggestions, setNextSuggestions] = useState<string[]>([]);
    const [currentTaskId, setCurrentTaskId] = useState<string>('');
    const [error, setError] = useState<AgentError | null>(null);

    // Abort controllers
    const chatAbortControllerRef = useRef<AbortController | null>(null);
    const suggestionsAbortControllerRef = useRef<AbortController | null>(null);

    // 使用从参数传入的值
    const appId = currentAppId;
    const appType = currentAppType;

    // 更新消息
    const updateMessage = useCallback((messageId: string, updates: Partial<Message>) => {
        setMessages((prevMessages: Message[]) => 
            prevMessages.map((message: Message) => 
                message.id === messageId 
                    ? { ...message, ...updates }
                    : message
            )
        );
    }, [setMessages]);

    // 添加消息
    const addMessage = useCallback((message: Message) => {
        setMessages((prevMessages: Message[]) => [...prevMessages, message]);
    }, [setMessages]);

    // 删除消息
    const deleteMessage = useCallback((messageId: string) => {
        setMessages((prevMessages: Message[]) => 
            prevMessages.filter((message: Message) => message.id !== messageId)
        );
    }, [setMessages]);

    // 更新消息的Agent思考过程
    const updateMessageAgentThoughtByPosition = useCallback((messageId: string, position: number, agentThought: AgentThought) => {
        setMessages((prevMessages: Message[]) => 
            prevMessages.map((message: Message) => {
                if (message.id === messageId) {
                    const updatedThoughts = [...(message.agent_thoughts || [])];
                    // 确保数组有足够的长度，避免稀疏数组
                    while (updatedThoughts.length <= position) {
                        updatedThoughts.push({
                            id: '',
                            message_id: messageId,
                            position: updatedThoughts.length,
                            thought: '',
                            observation: '',
                            tool: '',
                            tool_input: '',
                            created_at: Date.now(),
                            message_files: [],
                            conversation_id: message.conversation_id || ''
                        });
                    }
                    updatedThoughts[position] = agentThought;
                    return { ...message, agent_thoughts: updatedThoughts };
                }
                return message;
            })
        );
    }, [setMessages]);

    const {
        value,
        setValue,
        covsetting,
        transformMessageFiles,
        transformShowMessageFiles,
        clearInput,
        setIsSend
    } = useChatInput();

    // 清理函数
    const cleanup = useCallback(() => {
        if (chatAbortControllerRef.current) {
            chatAbortControllerRef.current.abort();
            chatAbortControllerRef.current = null;
        }
        if (suggestionsAbortControllerRef.current) {
            suggestionsAbortControllerRef.current.abort();
            suggestionsAbortControllerRef.current = null;
        }
        setMessageLoading(false);
        setNextSuggestions([]);
        setCurrentTaskId('');
        setError(null);
    }, []);

    // 组件卸载时清理
    useEffect(() => {
        return cleanup;
    }, [cleanup]);

    // 错误处理函数
    const handleError = useCallback((error: unknown, defaultMessage: string): AgentError => {
        let agentError: AgentError;
        
        if (error instanceof Error) {
            if (error.name === 'AbortError') {
                agentError = new Error('操作已取消') as AgentError;
                agentError.code = 'ABORTED';
            } else if (error.message.includes('网络')) {
                agentError = new Error('网络连接异常，请检查网络设置') as AgentError;
                agentError.isNetworkError = true;
            } else {
                agentError = error as AgentError;
            }
        } else {
            agentError = new Error(defaultMessage) as AgentError;
        }
        
        setError(agentError);
        return agentError;
    }, []);

    // 获取建议问题
    const getMessageSuggestions = useCallback(async (messageId: string, appId: string, appType: string) => {
        if (!messageId || !appId || !appType) return;

        if (suggestionsAbortControllerRef.current) {
            suggestionsAbortControllerRef.current.abort();
        }

        const newSuggestionsAbortController = new AbortController();
        suggestionsAbortControllerRef.current = newSuggestionsAbortController;

        try {
            const res = await agentGetSuggestedQuestions({
                message_id: messageId,
                app_id: appId,
                app_type: appType
            });
            
            if (res?.data && Array.isArray(res.data)) {
                setNextSuggestions(res.data);
            }
        } catch (error) {
            if (error instanceof Error && error.name !== 'AbortError') {
            }
        } finally {
            if (suggestionsAbortControllerRef.current === newSuggestionsAbortController) {
                suggestionsAbortControllerRef.current = null;
            }
            onAutoScroll?.();       // 自动滚动到最底部
        }
    }, [onAutoScroll]);

    // 创建新会话
    const createNewConversation = useCallback(async (id: string, appId: string, appType: string, title: string) => {
        try {
            await createConversation({
                id,
                app_id: appId,
                app_type: appType,
                name: title
            });

            setCurrentConversation({
                id,
                app_id: appId,
                app_type: appType,
                app_mode: 'agent',
                name: title,
                app_icon: '',   
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                pinned: false,
            });
            setConvIdToSession(appId, appType, id);
        } catch  {
            toast.error('创建新会话失败');
        }
    }, [setCurrentConversation]);

    // 发送消息
    const handleSendMessage = useCallback(async (question: string = '') => {
        // 防止重复提交
        if (messageLoading || !currentAppId || !currentAppType) {
            return;
        }

        const finalQuery = sanitizeInput(question || value, { maxLength: 65536 });
        
        // 确保 query 不为空
        if (!finalQuery.trim()) {
            const error = new Error('消息内容不能为空') as AgentError;
            error.code = 'EMPTY_QUERY';
            handleError(error, '消息内容不能为空');
            toast.error('消息内容不能为空');
            return;
        }

        // 获取当前会话ID
        const currentConvId = getConvIdFromSession(currentAppId, currentAppType) || '';
        const showMessageFiles = transformShowMessageFiles();
        
        const tempMessage: Message = {
            id: 'temp-' + Date.now(),
            conversation_id: currentConvId,
            agent_thoughts: [],
            status: 'pending',
            inputs: {},
            parent_message_id: '',
            query: finalQuery,
            answer: '',
            message_files: showMessageFiles,
            feedback: null,
            retriever_resources: [],
            created_at: new Date()
        };

        // 取消之前的请求
        cleanup();
        
        const newChatAbortController = new AbortController();
        chatAbortControllerRef.current = newChatAbortController;
        
        // 清理输入和建议
        clearInput();
        setNextSuggestions([]);
        setError(null);
        addMessage(tempMessage);
        setMessageLoading(true);
        setIsSend(false);
        onAutoScroll?.();

        try {
            const uploadmessagefiles = transformMessageFiles();
            
            // 构建请求体
            const requestBody: AgentChatBody = {
                app_id: appId,
                query: tempMessage.query,
                inputs: {
                    "websearch_enabled": covsetting.websearch ? 1 : 0, 
                    "deepthinking_enabled": covsetting.deepthinking ? 1 : 0,
                },
                response_mode: 'streaming',
                files: uploadmessagefiles || [],
                auto_generate_name: true
            };
            
            // 只有当convId不为空时才添加conversation_id
            if (currentConvId && currentConvId.trim() !== '') {
                requestBody.conversation_id = currentConvId;
            }
            
            let messageId = tempMessage.id;
            let answer = '';
            const messagefiles: MessageFile[] = [];
            let realConversationId = currentConvId || '';
            let isNewConversation = !realConversationId;

            await agentChat({
                body: requestBody,
                app_type: appType,
                onMessage: ({ status, data, msg }) => {
                    if (status !== 'success') {
                        throw new Error(msg || '消息发送失败');
                    }
                    
                    // 更新消息ID
                    if (data.message_id && messageId.includes('temp-')) {
                        messageId = data.message_id;
                        updateMessage(tempMessage.id, { id: messageId });
                    }
                    
                    // 处理新会话
                    if (data.conversation_id && isNewConversation) {
                        realConversationId = data.conversation_id;
                        if (realConversationId !== '' && isNewConversation) {
                            const title = (question || value).slice(0, 10);
                            createNewConversation(realConversationId, appId, appType, title);
                            isNewConversation = false;
                        }
                    }
                    
                    // 设置任务ID
                    if (data.task_id) {
                        setCurrentTaskId(data.task_id);
                    }
                    
                    // 处理不同事件
                    switch (data.event) {
                        case 'workflow_started':
                        case 'node_started':
                        case 'node_finished':
                        case 'workflow_finished':
                            break;
                            
                        case 'agent_thought':
                            if (data.position !== undefined) {
                                const agentThought: AgentThought = {
                                    id: data.id || '',
                                    message_id: messageId,
                                    position: data.position,
                                    thought: data.thought || '',
                                    observation: data.observation || '',
                                    tool: data.tool || '',
                                    tool_input: data.tool_input || '',
                                    created_at: data.created_at || Date.now(),
                                    message_files: data.message_files || [],
                                    conversation_id: realConversationId
                                };
                                updateMessageAgentThoughtByPosition(messageId, data.position, agentThought);
                            }
                            break;
                            
                        case 'agent_message':
                        case 'message':
                            if (data.answer !== undefined) {
                                answer += data.answer;
                                updateMessage(messageId, {
                                    answer: answer,
                                    conversation_id: realConversationId,
                                    id: messageId
                                });
                            }
                            break;
                            
                        case 'message_file':
                            if (data.id !== undefined) {
                                messagefiles.push({ 
                                    id: data.id,
                                    type: data.type,
                                    url: data.url,
                                    belongs_to: "assistant",
                                    filename: data.filename,
                                    mime_type: data.mime_type,
                                    size: data.size,
                                    transfer_method: 'local_file'
                                });
                                updateMessage(messageId, {
                                    message_files: [...messagefiles],
                                    conversation_id: realConversationId,
                                    id: messageId
                                });
                            }
                            break;
                            
                        case 'message_replace':
                            if (data.answer !== undefined) {
                                answer = data.answer;
                                updateMessage(messageId, {
                                    answer: answer,
                                    conversation_id: realConversationId,
                                    id: messageId
                                });
                            }
                            break;
                            
                        case 'message_end':
                            // 更新会话时间
                            if (realConversationId) {
                                updateConversationTime(realConversationId, new Date().toISOString());
                            }
                            updateMessage(messageId, {
                                status: 'completed',
                                conversation_id: realConversationId,
                                id: messageId,
                                retriever_resources: data.metadata.retriever_resources || []
                            });
                            break;
                    }
                    onAutoScroll?.();
                },
                signal: newChatAbortController.signal
            });

            // 获取建议问题
            if (messageId && !messageId.includes('temp-')) {
                getMessageSuggestions(messageId, appId, appType);
            }

        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
                return;
            }
            
            const agentError = handleError(error, '发送消息失败');
            updateMessage(tempMessage.id, {
                status: 'failed',
                answer: agentError.isNetworkError ? '网络连接异常，请检查网络后重试' : '发送失败，请重试'
            });
            
            if (agentError.code !== 'EMPTY_QUERY') {
                toast.error(agentError.message);
            }
        } finally {
            setMessageLoading(false); 
            setIsSend(false);
            if (chatAbortControllerRef.current === newChatAbortController) {
                chatAbortControllerRef.current = null;
            }
        }
    }, [messageLoading, currentAppId, currentAppType, value, transformShowMessageFiles, cleanup, clearInput, addMessage, setIsSend, onAutoScroll, handleError, transformMessageFiles, appId, covsetting.websearch, covsetting.deepthinking, appType, updateMessage, createNewConversation, getMessageSuggestions, updateMessageAgentThoughtByPosition]);

    // 反馈处理
    const handleFeedbackClick = useCallback((message_id: string, rating: "like" | "dislike" | null) => {
        if (message_id.includes('temp-')) return;
        
        updateMessage(message_id, {
            feedback: { rating }
        });
        
        agentFeedbackMessage({
            message_id,
            rating: rating || 'like',
            app_id: appId,
            app_type: appType
        }).catch(() => {
            updateMessage(message_id, {
                feedback: null
            });
            toast.error('反馈提交失败');
        });
    }, [updateMessage, appId, appType]);

    // 建议问题点击
    const handleSuggestionClick = useCallback(async (question: string) => {
        if (!question.trim()) return;
        setValue(question);
        await handleSendMessage(question);
    }, [setValue, handleSendMessage]);

    // 重新生成
    const handleRegenerate = useCallback(async (messageId: string) => {
        if (messageId.includes('temp-') || messageLoading) return;
        
        const message = messages.find(m => m.id === messageId);
        if (!message) return;
        
        deleteMessage(messageId);
        await handleSendMessage(message.query);
    }, [deleteMessage, handleSendMessage, messages, messageLoading]);

    // 停止生成
    const handleStopGeneration = useCallback(async () => {
        if (chatAbortControllerRef.current) {
            chatAbortControllerRef.current.abort();
            chatAbortControllerRef.current = null;
        }
        
        if (currentTaskId) {
            try {
                await agentStopResponding({
                    task_id: currentTaskId,
                    app_id: appId,
                    app_type: appType
                });
            } catch {
                toast.error('停止生成失败');
            } finally {
                setCurrentTaskId('');
            }
        }
        
        setMessageLoading(false);
        setIsSend(false);
    }, [currentTaskId, appId, appType, setIsSend]);

    return {
        messageLoading,
        nextSuggestions,
        error,
        handleSendMessage,
        handleFeedbackClick,
        handleSuggestionClick,
        handleRegenerate,
        handleStopGeneration,
        cleanup,
    };
}; 