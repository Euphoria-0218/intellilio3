import { MessageFile, RetrieverResource, Feedback } from '@/models/messages'
import { memo, useState } from 'react'
import { RotateCcw, ThumbsUp, ThumbsDown, Loader } from 'lucide-react'
import Markdown from '../../base/markdown/markdown'
import { FileCard } from '../../base/file-card'
import ResourceReferences from '../../base/resource-references'
import AgentThoughts from '../../base/agent-thoughts'

import type { AgentThought } from '@/models/messages'
import MobileCopyButton from '../../base/copy-button/mobile'

interface AssistantBubbleProps {
    answer: string;
    messageFiles?: MessageFile[];
    retrieverResources?: RetrieverResource[];
    feedback?: Feedback | null ;
    onFeedback?: (rating: 'like' | 'dislike' | null) => void;
    onRegenerate?: () => void;
    agentAvatarUrl?: string;
    MessageLoading: boolean;
    onPreviewAttachment?: (messageFiles: MessageFile) => void;
    agentAvatarClassName?: string;
    agentThoughts?: AgentThought[];
}

const MobileAssistantBubble = ({
    answer,
    messageFiles = [],
    retrieverResources = [],
    feedback = null,
    onFeedback,
    onRegenerate,
    agentAvatarUrl,
    agentAvatarClassName,
    MessageLoading = false,
    onPreviewAttachment,
    agentThoughts = [],
}: AssistantBubbleProps) => {

    // Filter only assistant files
    const assistantFiles = messageFiles.filter(
        (file) => file.belongs_to === 'assistant'
    )
    const [feedbackRating, setFeedbackRating] = useState<'like' | 'dislike' | null>(
        feedback?.rating || null
    )

    const handleFeedbackClick = (rating: 'like' | 'dislike') => {
        if (feedbackRating === rating) {
            // If clicking the same rating button again, reset to null
            setFeedbackRating(null)
            onFeedback?.(null)
        } else {
            // Otherwise set the new rating
            setFeedbackRating(rating)
            onFeedback?.(rating)
        }
    }

    return (
        <div
            className='flex justify-start mb-2 group w-full'
        >
            <div className='flex flex-col justify-start items-start gap-1 w-full'>
                {/* Agent avatar - 保持在上方的移动端布局 */}
                {agentAvatarUrl && (
                    <div className="flex-shrink-0 mr-1 mt-1">
                        {agentAvatarUrl.startsWith('http') || agentAvatarUrl.startsWith('data:') ? (
                            <img
                                src={agentAvatarUrl}
                                alt="Assistant Avatar"
                                className={`size-8 rounded-full object-cover ${agentAvatarClassName}`}
                                draggable={false}
                            />
                        ) : (
                            <div className={`size-8 rounded-full bg-gradient-to-br from-muted to-accent 
                                ring-1 ring-border flex items-center justify-center text-lg ${agentAvatarClassName}`}>
                                {agentAvatarUrl || '🤖'}
                            </div>
                        )}
                    </div>
                )}

                {/* Main bubble container */}
                <div className='flex flex-col items-start gap-1 w-full'>
                    {/* AgentThoughts 展示在消息内容区域内，上方 */}
                    {agentThoughts && agentThoughts.length > 0 && (
                        <div className="w-full">
                            <AgentThoughts agentThoughts={agentThoughts} />
                        </div>
                    )}
                    
                    <div className='text-foreground px-1 py-2 rounded-lg w-full'>
                        {answer && (
                            <div className='w-full break-words'>
                                <Markdown value={answer} />
                            </div>
                        )}

                        {assistantFiles.length > 0 && (
                            <div className='flex flex-wrap gap-2 mt-2 w-full'>
                                {assistantFiles.map((file, index) => (
                                    <FileCard
                                        key={'assistant_file'+index}
                                        file={file}
                                        index={index}
                                        showTip={true}
                                        onPreview={(index: number) => { onPreviewAttachment?.(assistantFiles[index]) }}
                                        className="scale-90" // 稍微缩小适配移动端
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* RAG 相关内容 - 使用电脑端的ResourceReferences组件 */}
                    {retrieverResources && Array.isArray(retrieverResources) && retrieverResources.length > 0 && (
                        <>
                            <span className="ml-1 text-muted-foreground text-xs pr-2 mt-1">参考</span>
                            <ResourceReferences resources={retrieverResources} />
                        </>
                    )}

                    {MessageLoading && (
                        <div className='flex flex-wrap gap-1'>
                            <div className='flex items-center gap-1 px-2'>
                                <Loader className='size-4 animate-spin text-foreground' />
                            </div>
                        </div>
                    )}

                    {/* Combined action buttons at the bottom */}
                    {!MessageLoading && (
                        <div
                            className={`flex items-center gap-2 opacity-100 transition-opacity`}
                        >
                            {/* 复制按钮 */}
                            <MobileCopyButton content={answer} />

                            {/* 重试按钮 */}
                            {onRegenerate && (
                                <button
                                    onClick={onRegenerate}
                                    className='size-6 inline-flex rounded-sm p-1 hover:bg-muted transition-colors items-center justify-center text-muted-foreground hover:text-foreground'
                                >
                                    <RotateCcw className='size-4' />
                                </button>
                            )}

                            {/* 点赞按钮 */}
                            <button
                                onClick={() => handleFeedbackClick('like')}
                                className={`size-6 inline-flex rounded-sm p-1 transition-colors items-center justify-center ${feedbackRating === 'like'
                                    ? 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20'
                                    : 'text-muted-foreground hover:text-green-600 hover:bg-green-50 dark:hover:text-green-400 dark:hover:bg-green-900/20'
                                    }`}
                            >
                                <ThumbsUp className='size-4' />
                            </button>

                            {/* 点踩按钮 */}
                            <button
                                onClick={() => handleFeedbackClick('dislike')}
                                className={`size-6 inline-flex rounded-sm p-1 transition-colors items-center justify-center ${feedbackRating === 'dislike'
                                    ? 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20'
                                    : 'text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-900/20'
                                    }`}
                            >
                                <ThumbsDown className='size-4' />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default memo(MobileAssistantBubble)