import { Message, MessageFile } from '@/models/messages'
import { ChevronRight } from 'lucide-react'
import { memo, useState } from 'react'
import FilePreviewModal from '../../file-preview-modal'
import MobileAssistantBubble from '../MobileMessageBubble/assistant-bubble'
import MobileMessageBubble from '../MobileMessageBubble'

interface MessageContentProps {
    messages?: Message[]
    loading?: boolean
    agentAvatarUrl?: string
    onFeedback?: (messageId: string, rating: 'like' | 'dislike' | null) => void
    onRegenerate?: (messageId: string) => void
    containerRef?: React.RefObject<HTMLDivElement | null>
    welcomeMessage?: {
        content: string
        presetQuestions?: string[]
    }
    onQuestionSelect?: (question: string) => void
    suggestedQuestions?: string[] // New prop for suggested questions at the end
    className?: string
}

const MobileMessageContent = ({
    messages = [],
    loading = false,
    agentAvatarUrl,
    onFeedback,
    onRegenerate,
    containerRef,
    welcomeMessage,
    onQuestionSelect,
    className,
    suggestedQuestions = [], // Default to empty array
}: MessageContentProps) => {

    const [filePreviewVisable , setFilePreviewVisable] = useState(false)
    const [currentPreviewFile, setCurrentPreviewFile] = useState<MessageFile | null>(null)
    const handleFilePreview = (MessageFile: MessageFile) => {
        if (!filePreviewVisable && MessageFile.type === 'image'){
            setCurrentPreviewFile(MessageFile)
            setFilePreviewVisable(true)
        } 
    }

    if (messages.length === 0 && !welcomeMessage) {
        return (
            <div className='flex flex-col items-center justify-center h-64 text-muted-foreground'>
                <div className='text-4xl mb-2'>💬</div>
                <p className='text-sm'>{loading ? '加载消息中...' : '没有消息'}</p>
            </div>
        )
    }

    return (
        <div
            ref={containerRef}
            className={`space-y-4 h-full ${className}`}
        >
            {/* 显示开场白（第一条消息且是助理消息时） */}
            {welcomeMessage && welcomeMessage.content && (
                <div className='welcome-message w-full'>
                    <MobileAssistantBubble
                        answer={welcomeMessage.content}
                        agentAvatarUrl={agentAvatarUrl} 
                        MessageLoading={false}
                        agentAvatarClassName='size-6'
                        onPreviewAttachment={handleFilePreview}
                    />

                    {/* 预设问题按钮 - 使用主题色 */}
                    {welcomeMessage.presetQuestions?.length && messages.length === 0 ? (
                        <div className='preset-questions ml-2 p-2 w-[65vw]'>
                            <div className='text-sm text-muted-foreground mb-2'>您可能想问：</div>
                            <div className='grid grid-cols-1 gap-2 w-full'>
                                {welcomeMessage.presetQuestions.map((question, index) => (
                                    <button
                                        key={index}
                                        className='flex items-center justify-between w-full text-left p-2 rounded-lg border border-border hover:border-primary hover:text-primary hover:bg-accent/50 transition-colors text-sm'
                                        onClick={() => onQuestionSelect?.(question)}
                                    >
                                        <span className='truncate'>{question}</span>
                                        <ChevronRight className='size-4 opacity-70' />
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </div>
            )}

            {/* 正常消息列表 */}
            {messages.length > 0 && messages.map((message, index) => {
                const isLastMessage = index === messages.length - 1
                const showSuggestedQuestions = isLastMessage && 
                    !loading && 
                    message.answer && 
                    suggestedQuestions.length > 0

                return (
                    <div key={`message-${message.id}`} className='message-bubble'>
                        <MobileMessageBubble
                            message={message}
                            loading={loading && isLastMessage && !message.answer}
                            showRegenerate={
                                onRegenerate !== undefined &&
                                isLastMessage &&
                                !loading &&
                                !!message.answer
                            }
                            agentAvatarUrl={agentAvatarUrl}
                            onFeedback={(rating) => onFeedback?.(message.id, rating)}
                            onRegenerate={() => onRegenerate?.(message.id)}
                            MessageLoading={loading && isLastMessage && !!message.answer}
                            onPreviewAttachment={handleFilePreview}
                        />

                        {/* 猜你想问 - 只在最后一条消息显示，使用主题色 */}
                        {!loading && showSuggestedQuestions && (
                            <div className='suggested-questions ml-2 p-2 max-w-[65vw] mt-2'>
                                <div className='text-sm text-muted-foreground mb-2'>猜你想问：</div>
                                <div className='grid grid-cols-1 gap-2 w-full'>
                                    {suggestedQuestions.map((question, qIndex) => (
                                        <button
                                            key={qIndex}
                                            className='flex items-center justify-between w-full text-left p-2 rounded-lg border border-border hover:border-primary hover:text-primary hover:bg-accent/50 transition-colors text-sm'
                                            onClick={() => onQuestionSelect?.(question)}
                                        >
                                            <span className='truncate'>{question}</span>
                                            <ChevronRight className='size-4 opacity-70' />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )
            })}
            <div className='h-28 mb-4'></div>

            <FilePreviewModal
                filename={currentPreviewFile?.filename}
                size={currentPreviewFile?.size}
                mime_type={currentPreviewFile?.mime_type}
                file={currentPreviewFile?.file}
                url={currentPreviewFile?.url}
                visible={filePreviewVisable}
                onClose={() =>{ setFilePreviewVisable(false); setCurrentPreviewFile(null)}}
            />
        </div>
    )
}

export default memo(MobileMessageContent)