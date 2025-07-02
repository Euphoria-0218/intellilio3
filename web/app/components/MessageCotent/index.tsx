import { Message, MessageFile } from '@/models/messages'
import MessageBubble from '../MessageBubble'
import AssistantBubble from '../MessageBubble/assistant-bubble'
import { ChevronRight, MessageCircle, Sparkles } from 'lucide-react'
import { memo, useState } from 'react'
import FilePreviewModal from '../file-preview-modal'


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

const MessageContent = ({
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
        if (!filePreviewVisable){
            setCurrentPreviewFile(MessageFile)
            setFilePreviewVisable(true)
        } 
    }

    if (messages.length === 0 && !welcomeMessage) {
        return (
            <div className='flex flex-col items-center justify-center h-64 text-muted-foreground'>
                <MessageCircle className='size-12 mb-4 opacity-50' />
                <p className='text-center'>
                    {loading ? '加载消息中...' : '还没有消息'}
                </p>
            </div>
        )
    }

    return (
        <div
            ref={containerRef}
            className={`space-y-4 pb-16 h-full ${className}`}
        >
            {/* Welcome Message Section */}
            {welcomeMessage && welcomeMessage.content && (
                <div className='welcome-message w-[95%] group p-0.5'>
                    <AssistantBubble
                        answer={welcomeMessage.content}
                        agentAvatarUrl={agentAvatarUrl} 
                        MessageLoading={false}
                    />

                    {/* Preset Questions - Styled like MessageBubble */}
                    {welcomeMessage.presetQuestions?.length && messages.length === 0 ? (
                        <div className='preset-questions ml-8 px-4 w-[35vw] mt-3'>
                            <div className='flex items-center gap-2 text-sm text-muted-foreground mb-3'>
                                <Sparkles className='size-4' />
                                <span>您可能想问：</span>
                            </div>
                            <div className='grid grid-cols-1 gap-2 w-full'>
                                {welcomeMessage.presetQuestions.map((question, index) => (
                                    <button
                                        key={index}
                                        className='group/question flex items-center justify-between w-full text-left p-3 rounded-lg border border-border bg-card hover:bg-accent hover:border-accent-foreground/20 transition-all duration-200 text-sm shadow-sm hover:shadow-md'
                                        onClick={() => onQuestionSelect?.(question)}
                                    >
                                        <span className='truncate text-card-foreground group-hover/question:text-accent-foreground'>
                                            {question}
                                        </span>
                                        <ChevronRight className='size-4 text-muted-foreground group-hover/question:text-accent-foreground transition-transform group-hover/question:translate-x-1' />
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </div>
            )}

            {/* Messages List - 优化渲染性能 */}
            {messages.length > 0 && messages.map((message, index) => {
                const isLastMessage = index === (messages.length - 1)
                const showSuggestedQuestions = isLastMessage && 
                    !loading && 
                    message.answer && 
                    suggestedQuestions.length > 0

                return (
                    <div key={`message-${message.id}`} className='message-bubble p-0.5'>
                        <MessageBubble
                            message={message}
                            loading={(loading && isLastMessage && (!message.answer || !message.agent_thoughts))}
                            showRegenerate={
                                onRegenerate !== undefined &&
                                isLastMessage &&
                                !loading &&
                                !!message.answer
                            }
                            agentAvatarUrl={agentAvatarUrl}
                            onFeedback={(rating) => onFeedback?.(message.id, rating)}
                            onRegenerate={() => onRegenerate?.(message.id)}
                            MessageLoading={loading && isLastMessage}
                            onPreviewAttachment={handleFilePreview}
                        />

                        {/* Suggested Questions - Styled like MessageBubble */}
                        {!loading && showSuggestedQuestions && (
                            <div className='suggested-questions ml-8 px-4 w-[35vw] mt-3 group'>
                                <div className='flex items-center gap-2 text-sm text-muted-foreground mb-3'>
                                    <Sparkles className='size-4' />
                                    <span>猜你想问：</span>
                                </div>
                                <div className='grid grid-cols-1 gap-2 w-full'>
                                    {suggestedQuestions.map((question, qIndex) => (
                                        <button
                                            key={qIndex}
                                            className='group/question flex items-center justify-between w-full text-left p-3 rounded-lg border border-border bg-card hover:bg-accent hover:border-accent-foreground/20 transition-all duration-200 text-sm shadow-sm hover:shadow-md'
                                            onClick={() => onQuestionSelect?.(question)}
                                        >
                                            <span className='truncate text-card-foreground group-hover/question:text-accent-foreground'>
                                                {question}
                                            </span>
                                            <ChevronRight className='size-4 text-muted-foreground group-hover/question:text-accent-foreground transition-transform group-hover/question:translate-x-1' />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )
            })}
            <div className='h-16 mb-4'></div>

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

export default memo(MessageContent)