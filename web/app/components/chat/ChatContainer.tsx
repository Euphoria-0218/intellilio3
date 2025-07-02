'use client'
import React, { useState, useEffect } from 'react';
import { App } from '@/models/apps';
import { Message } from '@/models/messages';
import { useAuth } from "@/context/user";
import EditableTitle from '@/app/components/base/conversation-name';
import MessageContent from '@/app/components/MessageCotent';
import ChatInput from '@/app/components/chat-input';

import { defaultAcceptedFileTypes } from '@/models/filestype';
import ChatSkeleton from './ChatSkeleton';

interface ChatContainerProps {
    currentApp: App | null;
    appType: string;
    conversationName: string;
    messages: Message[];
    nextSuggestions: string[];
    messageLoading: boolean;
    isInitLoading: boolean;
    outerDivRef: React.RefObject<HTMLDivElement | null>;
    
    // Event handlers
    onRename: (newName: string) => void;
    onSendMessage: (question?: string) => void;
    onQuestionSelect: (question: string) => void;
    onFeedback: (messageId: string, rating: "like" | "dislike" | null) => void;
    onRegenerate: (messageId: string) => void;
    onStopGeneration: () => void;

}

const ChatContainer: React.FC<ChatContainerProps> = React.memo(({
    currentApp,
    appType,
    conversationName,
    messages,
    nextSuggestions,
    messageLoading,
    isInitLoading,
    outerDivRef,
    onRename,
    onSendMessage,
    onQuestionSelect,
    onFeedback,
    onRegenerate,
    onStopGeneration,
}) => {
    const { user } = useAuth();
    
    // 整体渲染控制
    const [containerReady, setContainerReady] = useState(false);
    
    // 监听关键数据变化，控制容器显示
    useEffect(() => {
        if (isInitLoading) {
            setContainerReady(false);
            return;
        }
        
        // 延迟显示，确保内容渲染完成
        const timer = setTimeout(() => {
            setContainerReady(true);
        }, 100); // 给更多时间让内容完全渲染
        
        return () => clearTimeout(timer);
    }, [messages, isInitLoading, currentApp]);

    // 如果正在初始化，显示骨架屏
    if (isInitLoading &&  !currentApp) {
        return <ChatSkeleton />;
    }

    return (
        <>
        {/* 隐式渲染过程中的骨架屏 - 只覆盖聊天容器内部 */}
        {!containerReady && (
            <ChatSkeleton />
        )}
        <div 
            className={`relative h-full w-full flex flex-col-reverse items-center bg-background text-foreground chat-container ${
                containerReady ? 'ready' : 'preparing hidden'
            }`}
        >
            <div 
                ref={outerDivRef} 
                className="w-full relative h-full custom-scrollbar overflow-y-auto overflow-x-hidden"
                style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'transparent transparent',
                    scrollbarGutter: 'stable'
                }}
            >
                
                {/* 顶部标题 */}
                <div className="w-full sticky top-0 z-20 pt-1 pb-2 bg-gradient-to-b from-background via-background/80 to-transparent">
                    <div className="w-full px-4">
                        <EditableTitle
                            onTitleChange={onRename}
                            initialTitle={conversationName || '新的对话'}
                            className="pr-12 text-foreground"
                        />
                    </div>
                </div>
                
                {/* 消息内容 */}
                <div className="w-full mx-auto px-4 flex flex-col items-center">
                    <MessageContent 
                        className="w-[54vw] pb-42 text-foreground"
                        messages={messages} 
                        agentAvatarUrl={currentApp?.icon || ''} 
                        welcomeMessage={{
                            content: ` ${appType === 'local' ? ` **${user.name}** ${user.role === 'student' ? '同学' : '老师'}，您好 !` : ''} ` + (currentApp?.extraInfo?.opening_statement || ''),
                            presetQuestions: currentApp?.extraInfo?.suggested_questions || []
                        }}
                        suggestedQuestions={nextSuggestions}
                        onQuestionSelect={onQuestionSelect}
                        onFeedback={onFeedback}
                        onRegenerate={onRegenerate}
                        loading={messageLoading}
                    />
                </div>
            </div>
            
            {/* 底部输入栏 - 固定定位 */}
            <div className="absolute bottom-0 w-[95%]">
                <div className="mx-auto w-[55vw] pt-6 pb-4 bg-gradient-to-t from-background via-background/95 to-transparent py-1">
                    <ChatInput 
                        appId={currentApp?.id || 'temp'}
                        appType={appType}
                        className="w-full"  
                        onSend={onSendMessage}
                        isSend={messageLoading}
                        showWebSearch={currentApp?.extraInfo?.websearch_enabled || false}
                        showDeepThinking={currentApp?.extraInfo?.deepthinking_enabled || false}
                        acceptedFileTypes={currentApp?.extraInfo?.upload_accepted_types || defaultAcceptedFileTypes}
                        maxFileSizeMB={currentApp?.extraInfo?.upload_max_size || 10}
                        maxFiles={currentApp?.extraInfo?.upload_max_flies || 5}
                        disableFileUpload={currentApp?.extraInfo?.upload_enabled === false}
                        placeholder={`与 ${currentApp?.name} 聊天...`}
                        stopSend={onStopGeneration}
                    />
                </div>
            </div>
        </div>
        </>
    );
});

ChatContainer.displayName = 'ChatContainer';

export default ChatContainer; 