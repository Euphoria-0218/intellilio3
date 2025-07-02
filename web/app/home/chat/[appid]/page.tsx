'use client'
import React, { useEffect, useState } from 'react';
import { useAppSession } from '@/hooks/useAppSession';
import { useChatMessage } from '@/hooks/useChatMessage';
import { useScrollControl } from '@/hooks/useScrollControl';
import { useChatInput } from '@/context/chatinput';
import { Message } from '@/models/messages';
import ChatContainer from '@/app/components/chat/ChatContainer';
import { useRouter } from 'next/navigation';

const ChatPage = () => {
    const router = useRouter();
    
    // 本地状态管理
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { outerDivRef, autoScrollToBottom } = useScrollControl();
    const [isInit, setIsInit] = useState(false);
    




    const {
        currentApp,
        currentAppId,
        currentAppType,
        currentAppMode,
        currentConversation,
        setCurrentConversation,
        initializeApp,
        resetState,
        reParams,
        handleRenameConversation
    } = useAppSession(
        setIsLoading,
        setMessages,
        autoScrollToBottom
    );



    const {
        messageLoading,
        nextSuggestions,
        handleSendMessage,
        handleSuggestionClick,
        handleFeedbackClick,
        handleRegenerate,
        handleStopGeneration
    } = useChatMessage({
        currentAppType,
        currentAppId,
        setCurrentConversation,
        messages,
        setMessages,
        onAutoScroll: autoScrollToBottom
    });


    const { isSend, setIsSend } = useChatInput();




    useEffect(() => {
        if (currentAppId && currentAppType && !isInit) {
            if (reParams === '1') {
                resetState();
                router.replace(`/home/${currentAppMode}/${currentAppId}`)
            }
            initializeApp();
            setIsInit(true)
        }
    }, [currentAppId, currentAppType, reParams, initializeApp, resetState, router, currentAppMode, isLoading, isInit]);

    useEffect(() => {
        if (reParams === '1' && isInit) {
            resetState();
            initializeApp();
            router.replace(`/home/${currentAppMode}/${currentAppId}`)
        }
    }, [currentAppId, currentAppMode, initializeApp, isInit, reParams, resetState, router]);

    useEffect(() => {
        if (isSend && !isLoading && reParams === '0') {
            setIsSend(false)
            // 等待100ms后发送消息
            setTimeout(() => {
                handleSendMessage();
            }, 100);
        }
    }, [currentAppId, currentAppType, reParams, isLoading, isSend, handleSendMessage, setIsSend]);






    return (
        <div className="flex flex-col h-full">
            <ChatContainer
                currentApp={currentApp}
                appType={currentAppType}
                conversationName={currentConversation?.name || '新的对话'}
                messages={messages}
                nextSuggestions={nextSuggestions}
                messageLoading={messageLoading}
                isInitLoading={isLoading}
                outerDivRef={outerDivRef}
                onRename={handleRenameConversation}
                onSendMessage={handleSendMessage}
                onQuestionSelect={handleSuggestionClick}
                onFeedback={handleFeedbackClick}
                onRegenerate={handleRegenerate}
                onStopGeneration={handleStopGeneration}
            />
        </div>
    );
};

export default ChatPage;