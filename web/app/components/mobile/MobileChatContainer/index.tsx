'use client'
import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { App } from '@/models/apps';
import { UserAppResponse } from '@/models/userapp';
import { Message } from '@/models/messages';
import { Conversation } from '@/models/conversations';
import { useAuth } from "@/context/user";
import { useChatInput } from '@/context/chatinput';
import { defaultAcceptedFileTypes } from '@/models/filestype';
import { 
    getAllConversation, 
    deleteConversation, 
    renameConversation 
} from '@/service/conversations/conversations';
import { setConvIdToSession } from '@/utils/convs';
import { HistoryConversationList } from '@/app/components/history-model/HistoryConversationList';
import { Button } from '@/app/components/ui/button';
import { 
    MessageSquare,
    ArrowLeft,
    Loader2,
    AlertCircle,
    Settings,
    X,
    Menu
} from 'lucide-react';
import MobileMessageContent from '@/app/components/mobile/MobileMessageContent';
import MobileChatInput from '@/app/components/mobile/MobileChatInput';
import MobileChatSkeleton from './MobileChatSkeleton';
import toast from 'react-hot-toast';

interface MobileChatContainerProps {
    currentApp: App | UserAppResponse | null;
    messages: Message[];
    nextSuggestions: string[];
    messageLoading: boolean;
    isInitLoading: boolean;
    outerDivRef: React.RefObject<HTMLDivElement | null>;
    
    // Event handlers
    onSendMessage: (question?: string) => void;
    onQuestionSelect: (question: string) => void;
    onFeedback: (messageId: string, rating: "like" | "dislike" | null) => void;
    onRegenerate: (messageId: string) => void;
    onStopGeneration: () => void;
    
    showAgents?: boolean;
    onShowAgentsClick?: () => void;
    showBackButton?: boolean;
    onBackClick?: () => void;
    
    showHistoryButton?: boolean;
    showNewChatButton?: boolean;
    conversationName?: string;
    
    // 新建会话回调
    onNewConversation?: () => void;
    
    headerContent?: React.ReactNode;
    appType: string;
}

const MobileChatContainer: React.FC<MobileChatContainerProps> = React.memo(({
    currentApp,
    messages,
    nextSuggestions,
    messageLoading,
    isInitLoading,
    outerDivRef,
    onSendMessage,
    onQuestionSelect,
    onFeedback,
    onRegenerate,
    onStopGeneration,
    showAgents = false,
    onShowAgentsClick,
    showBackButton = false,
    onBackClick,
    showHistoryButton = false,
    showNewChatButton = false,
    conversationName,
    onNewConversation,
    headerContent,
    appType,
}) => {
    const router = useRouter();
    const { user } = useAuth();
    const {
        value,
        setValue,
        attachments,
        setAttachments,
        covsetting,
        switchDeepThinking,
        switchWebSearch,
    } = useChatInput();

    // 整体渲染控制
    const [containerReady, setContainerReady] = useState(false);

    // 历史记录相关状态
    const [showHistory, setShowHistory] = useState(false);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [historyLoading, setHistoryLoading] = useState(false);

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

    // 获取历史会话
    const fetchConversations = useCallback(async () => {
        try {
            setHistoryLoading(true);
            const data = await getAllConversation();
            setConversations(data);
        } catch {
            toast.error('获取会话列表失败');
        } finally {
            setHistoryLoading(false);
        }
    }, []);

    // 重命名会话
    const handleRenameConversation = useCallback(async (id: string, newName: string) => {
        try {
            await renameConversation(id, newName);
            setConversations(prev => 
                prev.map(conv => 
                    conv.id === id ? { ...conv, name: newName } : conv
                )
            );
            toast.success('重命名成功');
        } catch {
            toast.error('重命名失败');
        }
    }, []);

    // 删除会话
    const handleDeleteConversation = useCallback(async (id: string) => {
        try {
            await deleteConversation(id);
            setConversations(prev => prev.filter(conv => conv.id !== id));
            toast.success('删除成功');
        } catch {
            toast.error('删除失败');
        }
    }, []);

    // 置顶/取消置顶会话
    const handlePinConversation = useCallback((id: string, result: { pinned: boolean }) => {
        setConversations(prev => 
            prev.map(conv => 
                conv.id === id ? { ...conv, pinned: result.pinned } : conv
            )
        );
        toast.success(result.pinned ? '置顶成功' : '取消置顶成功');
    }, []);

    // 点击会话跳转 - 与电脑端保持一致
    const handleConversationClick = useCallback(async (conversation: Conversation) => {
        setShowHistory(false);
        if (!currentApp) return;
        
        try {
            // 设置会话ID到sessionStorage（与电脑端一致）
            setConvIdToSession(conversation.app_id, conversation.app_type, conversation.id);
            
            // 跳转到对应页面，使用?re=1参数（与电脑端一致）
            router.push(`/v2/${conversation.app_mode}/${conversation.app_id}?re=1`);
        } catch {
            toast.error('切换会话失败');
        }
    }, [currentApp, router]);

    // 打开历史记录
    const openHistoryDrawer = async () => {
        await fetchConversations();
        setShowHistory(true);
    };

    // 创建新会话 - 与电脑端保持一致
    const handleCreateNewConv = () => {
        if (!currentApp) return;
        
        // 如果有新建会话回调，调用它
        if (onNewConversation) {
            onNewConversation();
        } else {
            // 清除当前会话ID，开始新对话（与电脑端一致）
            const appId = currentApp.id || '';
            const appMode = currentApp.mode || 'chat';
            setConvIdToSession(appId, appType, '');
            
            // 跳转到对应页面，使用?re=1参数（与电脑端一致）
            router.push(`/v2/${appMode}/${appId}?re=1`);
        }
    };

    // 获取应用配置
    const getAppConfig = () => {
        if (!currentApp) return null;

        // 处理不同类型的应用
        if ('extraInfo' in currentApp) {
            // 标准App类型
            return {
                id: currentApp.id,
                name: currentApp.name,
                icon: currentApp.icon,
                websearch_enabled: currentApp.extraInfo?.websearch_enabled || false,
                deepthinking_enabled: currentApp.extraInfo?.deepthinking_enabled || false,
                upload_enabled: currentApp.extraInfo?.upload_enabled !== false,
                upload_accepted_types: (currentApp.extraInfo as any)?.upload_accepted_types || defaultAcceptedFileTypes,
                upload_max_size: (currentApp.extraInfo as any)?.upload_max_size || 10,
                upload_max_flies: (currentApp.extraInfo as any)?.upload_max_flies || 5,
                opening_statement: currentApp.extraInfo?.opening_statement || '',
                suggested_questions: currentApp.extraInfo?.suggested_questions || []
            };
        } else {
            // UserAppResponse类型
            return {
                id: currentApp.id || '',
                name: currentApp.name || '用户应用',
                icon: currentApp.icon || '🤖',
                websearch_enabled: false,
                deepthinking_enabled: false,
                upload_enabled: true,
                upload_accepted_types: defaultAcceptedFileTypes,
                upload_max_size: 10,
                upload_max_flies: 5,
                opening_statement: currentApp.description || `您好！我是 ${currentApp.name}，很高兴为您服务。`,
                suggested_questions: []
            };
        }
    };

    const appConfig = getAppConfig();

    // 如果正在初始化，显示骨架屏
    if (isInitLoading && !currentApp) {
        return (
            <MobileChatSkeleton 
                showBackButton={showBackButton}
                onBackClick={onBackClick}
                headerContent={headerContent}
            />
        );
    }

    // 如果应用配置为空，显示骨架屏
    if (!appConfig) {
        return (
            <MobileChatSkeleton 
                showBackButton={showBackButton}
                onBackClick={onBackClick}
                headerContent={headerContent}
            />
        );
    }

    // 默认头部内容
    const defaultHeaderContent = (
        <div className="flex items-center px-4 py-2 h-12">
            {showBackButton && (
                <Button 
                    variant="iconOnly" 
                    size="sm"
                    onClick={onBackClick}
                    className="p-2 mr-2 size-6"
                >
                    <ArrowLeft className="h-4 w-4" />
                </Button>
            )}
            
            {showHistoryButton && (
                <Button
                    variant="iconOnly"
                    size="sm"
                    onClick={openHistoryDrawer}
                    className="p-2 mr-2 size-8"
                >
                    <Menu className="h-4 w-4" />
                </Button>
            )}
            
            <div className="flex-1 text-center">
                <div className="text-sm font-medium text-foreground">
                    {conversationName || `与 ${appConfig.name} 的对话`}
                </div>
            </div>
            
            {showNewChatButton && (
                <Button
                    variant="iconOnly"
                    size="sm"
                    onClick={handleCreateNewConv}
                    className="p-2 size-8"
                >
                    <MessageSquare className="h-4 w-4" />
                </Button>
            )}
        </div>
    );

    return (
        <>
            {/* 隐式渲染过程中的骨架屏 - 只覆盖聊天容器内部 */}
            {!containerReady && (
                <MobileChatSkeleton 
                    showBackButton={showBackButton}
                    onBackClick={onBackClick}
                    headerContent={headerContent}
                />
            )}
            
            {/* 历史记录推拉式抽屉 */}
            <div className={`fixed inset-0 z-50 transition-transform duration-300 ${showHistory ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* 抽屉背景遮罩 */}
                <div 
                    className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${showHistory ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => setShowHistory(false)}
                />
                
                {/* 抽屉内容 */}
                <div className="relative w-[85vw] max-w-sm h-full bg-background border-r border-border flex flex-col">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="flex-shrink-0 px-4 py-2"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold flex items-center gap-2">
                                <Menu className="w-5 h-5" />
                                历史记录
                            </h2>
                            <Button
                                variant="iconOnly"
                                size="sm"
                                onClick={() => setShowHistory(false)}
                                className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-full"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                    </motion.div>
                    
                    <div className="flex-1 overflow-hidden flex flex-col">
                        {/* 会话列表 */}
                        <div className="flex-1 overflow-y-auto scrollbar-none">
                            <AnimatePresence mode="wait">
                                {historyLoading ? (
                                    <motion.div
                                        key="loading"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ duration: 0.3 }}
                                        className="flex flex-col items-center justify-center py-8"
                                    >
                                        <Loader2 className="h-6 w-6 animate-spin text-primary mb-2" />
                                        <p className="text-sm text-muted-foreground">加载中...</p>
                                    </motion.div>
                                ) : conversations.length === 0 ? (
                                    <motion.div
                                        key="empty"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ duration: 0.3 }}
                                        className="flex flex-col items-center justify-center py-8"
                                    >
                                        <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                                        <p className="text-sm text-muted-foreground">暂无历史会话</p>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="conversations"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ duration: 0.3, delay: 0.1 }}
                                    >
                                        <HistoryConversationList
                                            conversations={conversations}
                                            onRenameConversation={handleRenameConversation}
                                            onDeleteConversation={handleDeleteConversation}
                                            onPinConversation={handlePinConversation}
                                            onConvClick={handleConversationClick}
                                            loading={historyLoading}
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* 用户信息和设置 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.2 }}
                            className="flex-shrink-0 border-t border-border p-2"
                        >
                            <div className="flex items-center justify-between">
                                {/* 用户信息 */}
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: 0.3 }}
                                    className="flex items-center space-x-3"
                                >
                                    <div className="size-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-lg font-bold overflow-hidden">
                                        {user.icon ? (
                                            <img
                                                src={user.icon}
                                                alt={user.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            user.name?.charAt(0)?.toUpperCase() || 'U'
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-foreground truncate">
                                            {user.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {user.role === 'admin' ? '管理员' : user.role === 'staff' ? '教职工' : '学生'}
                                        </p>
                                    </div>
                                </motion.div>
                                
                                {/* 设置按钮 */}
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: 0.4 }}
                                    className="flex items-center space-x-2"
                                >
                                    <Button
                                        variant="iconOnly"
                                        size="sm"
                                        onClick={() => {
                                            setShowHistory(false);
                                            router.push('/v2/setting');
                                        }}
                                        className="p-2"
                                    >
                                        <Settings className="w-4 h-4" />
                                    </Button>
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* 主体内容推移效果 */}
            <div className={`transition-transform duration-300 ${showHistory ? 'translate-x-[75vw]' : 'translate-x-0'}`}>
                <div className={`flex flex-col h-screen bg-background mobile-chat-container ${
                    containerReady ? 'ready' : 'preparing hidden'
                }`}>
                    {/* Header */}
                    <div className="sticky top-0 z-10">
                        {headerContent || defaultHeaderContent}
                    </div>

                    {/* Messages Container */}
                    <div 
                        ref={outerDivRef}
                        className="flex-1 overflow-y-auto px-3 pt-2 scrollbar-none"
                        style={{ scrollBehavior: 'smooth' }}
                    >
                        <MobileMessageContent
                            messages={messages}
                            welcomeMessage={{
                                content: `${user.name}${user.role === 'student' ? '同学' : '老师'}，您好！` + (appConfig.opening_statement || ''),
                                presetQuestions: appConfig.suggested_questions
                            }}
                            agentAvatarUrl={appConfig.icon || ''}
                            loading={messageLoading}
                            onFeedback={onFeedback}
                            onRegenerate={onRegenerate}
                            suggestedQuestions={nextSuggestions}
                            onQuestionSelect={onQuestionSelect}
                        />
                    </div>

                    {/* Chat Input */}
                    <div className="flex-shrink-0 p-3 bg-background">
                        <MobileChatInput
                            appId={appConfig.id || 'temp'}
                            value={value}
                            attachments={attachments}
                            setAttachments={setAttachments}
                            onChange={setValue}
                            onSend={onSendMessage}
                            isSend={messageLoading}
                            showAgents={showAgents}
                            onShowAgentsClick={onShowAgentsClick}
                            isDeepThinking={covsetting.deepthinking}
                            isWebSearch={covsetting.websearch}
                            onDeepThinkingToggle={switchDeepThinking}
                            onWebSearchToggle={switchWebSearch}
                            showDeepThinking={appConfig.deepthinking_enabled}
                            showWebSearch={appConfig.websearch_enabled}
                            showVoiceRecognition={true}
                            acceptedFileTypes={appConfig.upload_accepted_types}
                            maxFileSizeMB={appConfig.upload_max_size}
                            maxFiles={appConfig.upload_max_flies}
                            disableFileUpload={!appConfig.upload_enabled}
                            placeholder={`与 ${appConfig.name} 聊天...`}
                            stopSend={onStopGeneration}
                            rows={1}
                            appType={appType}
                        />
                    </div>
                </div>
            </div>
        </>
    );
});

MobileChatContainer.displayName = 'MobileChatContainer';

export default MobileChatContainer; 