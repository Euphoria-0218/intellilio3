import { MessageFile, RetrieverResource, Feedback } from '@/models/messages'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { memo, useState } from 'react'
import { ThumbsDown, ThumbsUp, Loader, RotateCcw } from 'lucide-react'
import CopyButton from '../base/copy-button'
import Markdown from '../base/markdown/markdown'
import { FileCard } from '../base/file-card'
import ResourceReferences from '../base/resource-references'
import AgentThoughts from '../base/agent-thoughts';
import type { AgentThought } from '@/models/messages';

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

const AssistantBubble = ({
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

    const [showActions, setShowActions] = useState(false)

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
            className='flex justify-start mb-2 group w-auto max-w-full'
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
        >
            <div className='flex items-start gap-1 w-full max-w-full'>
                {/* Agent avatar */}
                {agentAvatarUrl && (
                    <div className="flex-shrink-0 mr-1 mt-1">
                        {agentAvatarUrl.startsWith('http') || agentAvatarUrl.startsWith('data:') ? (
                            <img
                                src={agentAvatarUrl}
                                alt="Assistant Avatar"
                                className={`size-10 rounded-full object-cover ${agentAvatarClassName}`}
                                draggable={false}
                            />
                        ) : (
                            <div className={`size-10 rounded-full bg-gradient-to-br from-blue-50 to-purple-50 
                                ring-2 ring-border flex items-center justify-center text-2xl ${agentAvatarClassName}`}>
                                {agentAvatarUrl || '🤖'}
                            </div>
                        )}
                    </div>
                )}
                <div className='flex flex-col items-start gap-1 w-full'>
                    {/* AgentThoughts 展示在消息内容区域内，上方 */}
                    {agentThoughts && agentThoughts.length > 0 && (
                        <div className="w-[90%] pt-2">
                            <AgentThoughts agentThoughts={agentThoughts} />
                        </div>
                    )}
                    
                    <div className=' text-foreground px-1 py-2 rounded-lg w-full max-w-full'>
                        {answer && (
                            <div className='w-full break-words'>
                                <Markdown value={answer} />
                            </div>
                        )}

                        {/* 智能体的文件展示 */}
                        {assistantFiles.length > 0 && (
                            <div className='flex flex-wrap gap-2 mt-2 w-full'>
                                {assistantFiles.map((file, index) => (
                                    <FileCard
                                        key={'assistant_file'+index}
                                        file={file}
                                        index={index}
                                        showTip={true}
                                        onPreview={(index: number) => { onPreviewAttachment?.(assistantFiles[index]) } }

                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* RAG 相关内容 */}
                    {retrieverResources && Array.isArray(retrieverResources) && retrieverResources.length > 0 && (
                        <>
                            <span className="ml-1 text-muted-foreground text-xs pr-2 mt-1">参考</span>
                            <ResourceReferences resources={retrieverResources} />
                        </>
                    )}
                    { MessageLoading && (
                        <div className='flex flex-wrap gap-1'>
                            <div className='flex items-center gap-1 px-2 '>
                                <Loader className='size-4 animate-spin text-foreground ' />
                            </div>
                        </div>
                    )
                    }


                    {/* Combined action buttons at the bottom */}
                    {!MessageLoading &&
                        <div
                            className={`flex items-center gap-3 ${showActions ? 'opacity-100' : 'opacity-0'
                                } transition-opacity`}
                        >
                            {/* 复制按钮 */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div>
                                        <CopyButton content={answer} />
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>复制</TooltipContent>
                            </Tooltip>

                            {/* 重试按钮 */}
                            {onRegenerate && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <button
                                            onClick={onRegenerate}
                                            className='inline-flex rounded-sm p-1 hover:bg-muted transition-colors'
                                        >
                                            <RotateCcw className='size-4 text-muted-foreground hover:text-foreground' />
                                        </button>
                                    </TooltipTrigger>
                                    <TooltipContent>重试</TooltipContent>
                                </Tooltip>
                            )}

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <button
                                        onClick={() => handleFeedbackClick('like')}
                                        className={`size-6 inline-flex rounded-sm p-1 transition-colors ${feedbackRating === 'like'
                                            ? 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20'
                                            : 'text-muted-foreground hover:text-green-600 hover:bg-green-50 dark:hover:text-green-400 dark:hover:bg-green-900/20'
                                            }`}
                                    >
                                        <ThumbsUp className='size-4' />
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent>喜欢</TooltipContent>
                            </Tooltip>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <button
                                        onClick={() => handleFeedbackClick('dislike')}
                                        className={`size-6 inline-flex rounded-sm p-1 transition-colors ${feedbackRating === 'dislike'
                                            ? 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20'
                                            : 'text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-900/20'
                                            }`}
                                    >
                                        <ThumbsDown className='size-4' />
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent>不喜欢</TooltipContent>
                            </Tooltip>
                        </div>
                    }
                </div>
            </div>
        </div>
    )
}

export default memo(AssistantBubble)