'use client'
import React, { useEffect, useState } from 'react';
import { useAppSession } from '@/hooks/useAppSession';
import { useAgentMessage } from '@/hooks/useAgentMessage';
import { useScrollControl } from '@/hooks/useScrollControl';
// import { useChatInput } from '@/context/chatinput';
import { Message } from '@/models/messages';
import MobileChatContainer from '@/app/components/mobile/MobileChatContainer';
import { useRouter } from 'next/navigation';
import { setConvIdToSession } from '@/utils/convs';

const MobileAgentPage = () => {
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
        reParams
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
    } = useAgentMessage({
        currentAppType,
        currentAppId,
        setCurrentConversation,
        messages,
        setMessages,
        onAutoScroll: autoScrollToBottom
    });

    // const { isSend, setIsSend } = useChatInput();

    // 处理新建会话 - 与电脑端保持一致
    const handleNewConversation = () => {
        if (currentApp) {
            // 清除当前会话ID，开始新对话
            resetState();
            setConvIdToSession(currentAppId, currentAppType, '')
            router.push(`/v2/${currentAppMode}/${currentAppId}?re=1`);
        }
    };

    useEffect(() => {
        if (currentAppId && currentAppType && !isInit) {
            if (reParams === '1') {
                resetState();
                router.replace(`/v2/${currentAppMode}/${currentAppId}`)
            }
            initializeApp();
            setIsInit(true)
        }
    }, [currentAppId, currentAppType, reParams, initializeApp, resetState, router, currentAppMode, isLoading, isInit]);

    useEffect(() => {
        if (reParams === '1' && isInit) {
            resetState();
            initializeApp();
            router.replace(`/v2/${currentAppMode}/${currentAppId}`)
        }
    }, [currentAppId, currentAppMode, initializeApp, isInit, reParams, resetState, router]);

    // useEffect(() => {
    //     if (isSend && !isLoading && reParams === '0') {
    //         setIsSend(false)
    //         handleSendMessage();
    //     }
    // }, [currentAppId, currentAppType, reParams, isLoading, isSend, handleSendMessage, setIsSend]);

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <MobileChatContainer
                currentApp={currentApp}
                appType={currentAppType}
                conversationName={currentConversation?.name || '新的对话'}
                messages={messages}
                nextSuggestions={nextSuggestions}
                messageLoading={messageLoading}
                isInitLoading={isLoading}
                outerDivRef={outerDivRef}
                onSendMessage={handleSendMessage}
                onQuestionSelect={handleSuggestionClick}
                onFeedback={handleFeedbackClick}
                onRegenerate={handleRegenerate}
                onStopGeneration={handleStopGeneration}
                showHistoryButton={true}
                showNewChatButton={true}
                showAgents={true}
                onShowAgentsClick={() => { router.push(`/v2/apps`) }}
                onNewConversation={handleNewConversation}
            />
        </div>
    );
};

export default MobileAgentPage; 