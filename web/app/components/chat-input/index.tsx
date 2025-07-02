import React, { useRef, useEffect } from 'react';
import {
    Lightbulb,
    Paperclip,
    Send,
    Search,
    Pause,
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/app/components/ui/tooltip';
import ToggleActionButton from '../base/toggle-action-button';
import FilePreviewModal from '../file-preview-modal';
import { debounce } from 'lodash-es';
import { MessageFile } from '@/models/messages';
import ChatInputButton from '../base/chatinput-button';
import { AttachmentCard } from '../base/attachment-card';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useFilePreview } from '@/hooks/useFilePreview';
import { useChatInput } from '@/context/chatinput';
import { cn } from '@/lib/utils';
import VoiceRecognition from '../base/voice-recognition';
import toast from 'react-hot-toast';


interface ChatInputProps {
    onSend: () => void;
    onBulbClick?: () => void;
    onAttachClick?: () => void;
    showDeepThinking?: boolean;
    showWebSearch?: boolean;
    showBulb?: boolean;
    showAttach?: boolean;
    showSend?: boolean;
    showVoiceRecognition?: boolean;
    isSend?: boolean;
    placeholder?: string;
    className?: string;
    rows?: number;
    maxRows?: number;
    acceptedFileTypes?: string;
    updateFilelimit?: number;
    maxFileSizeMB?: number;
    maxFiles?: number;
    stopSend?: () => void;
    appId: string;
    appType: string;
    onFilesUploaded?: (files: MessageFile[]) => void;
    disableFileUpload?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({
    onSend = () => { },
    onBulbClick = () => { },
    showDeepThinking = true,
    showWebSearch = true,
    showBulb = false,
    showAttach = true,
    showSend = true,
    showVoiceRecognition = true,
    placeholder = '随时随地智问南狮，做您的好帮手',
    className = '',
    rows = 2,
    maxRows = 6,
    isSend = false,
    acceptedFileTypes,
    maxFileSizeMB = 15,
    maxFiles = 8,
    stopSend = () => { },
    appId = '',
    appType = '',
    onFilesUploaded = () => { },
    disableFileUpload = false,
}) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // 使用ChatInput上下文
    const { value, setValue, attachments, setAttachments, covsetting, switchDeepThinking, switchWebSearch } = useChatInput();

    // 使用文件上传hook（传入attachments状态）
    const {
        isDragging,
        processFiles,
        removeAttachment,
        dragHandlers,
        handlePaste,
        maxFiles: hookMaxFiles,
        disableFileUpload: hookDisableFileUpload
    } = useFileUpload({
        appId,
        appType,
        attachments,
        setAttachments,
        maxFileSizeMB,
        maxFiles,
        acceptedFileTypes,
        onFilesUploaded,
        disableFileUpload
    });

    // 使用文件预览hook
    const {
        filePreviewVisible,
        currentPreviewFile,
        openPreview,
        closePreview
    } = useFilePreview();

    // 语音识别处理函数
    const handleTextRecognized = (text: string) => {
        if (text.trim()) {
            // 将识别的文本添加到当前输入值中
            const currentValue = textareaRef.current?.value || '';
            const newValue = currentValue + (currentValue ? ' ' : '') + text.trim();
            setValue(newValue);
            if (textareaRef.current) {
                textareaRef.current.value = newValue;
                adjustTextareaHeight();
            }
        }
    };

    const handleVoiceError = (error: string) => {
        toast.error(error);
    };

    // 调整文本框高度
    const adjustTextareaHeight = () => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const newHeight = Math.min(textareaRef.current.scrollHeight, maxRows * 24);
            textareaRef.current.style.height = `${newHeight}px`;
        }
    };

    const debouncedOnChange = debounce(
        (newValue: string) => {
            setValue(newValue);
        }, 100)

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        adjustTextareaHeight();
        debouncedOnChange(e.target.value);
    };

    useEffect(() => {
        adjustTextareaHeight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [attachments]);

    useEffect(() => {
        if (isSend) {
            if (textareaRef.current) textareaRef.current.value = '';
        }
    }, [isSend]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey && !isSend) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSend = () => {
        // 防止重复提交
        if (isSend) return;
        
        const currentValue = textareaRef.current?.value || value;
        
        if (currentValue.trim() || attachments.length > 0) {
            // 使用 setTimeout 确保状态更新后再调用 onSend
            setTimeout(() => {
                onSend();
                if (textareaRef.current) {
                    textareaRef.current.value = '';
                    adjustTextareaHeight();
                }
            }, 0);
        }
    };

    // 文件上传功能
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (hookDisableFileUpload) return;
        
        if (e.target.files && e.target.files.length > 0) {
            await processFiles(e.target.files);
        }
        // Reset file input
        if (e.target) {
            e.target.value = '';
        }
    };

    const handlePreview = (index: number) => {
        openPreview(attachments, index);
    };

    const triggerFileInput = () => {
        if (hookDisableFileUpload) return;
        
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <TooltipProvider>
            <div 
                ref={containerRef}
                className={cn(
                    "rounded-2xl bg-input border border-solid p-3 relative transition-colors",
                    isDragging ? 'border-primary bg-primary/10' : 'border-border',
                    className
                )}
                onDragEnter={hookDisableFileUpload ? undefined : dragHandlers.onDragEnter}
                onDragLeave={hookDisableFileUpload ? undefined : (e) => dragHandlers.onDragLeave(e, containerRef)}
                onDragOver={hookDisableFileUpload ? undefined : dragHandlers.onDragOver}
                onDrop={hookDisableFileUpload ? undefined : dragHandlers.onDrop}
            >
                {/* 拖放文件覆盖层 */}
                {isDragging && (
                    <div className="absolute inset-0 bg-primary/10 bg-opacity-70 rounded-xl border-2 border-dashed border-primary flex items-center justify-center z-10">
                        <div className="text-center p-2 flex flex-col items-center">
                            <Paperclip className="w-5 h-5 text-primary mb-2" />
                            <p className="text-primary font-medium">拖拽文件到此处上传</p>
                        </div>
                    </div>
                )}
                
                {/* 隐藏的文件输入 */}
                {!hookDisableFileUpload && (
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        multiple
                        accept={acceptedFileTypes}
                        style={{ display: 'none' }}
                    />
                )}
                
                {/* 附件预览 */}
                {!hookDisableFileUpload && attachments.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-2">
                        {attachments.map((attachment, index) => (
                            <AttachmentCard 
                                attachment={attachment}
                                index={index}
                                openPreview={handlePreview}
                                removeAttachment={removeAttachment}
                                key={index}
                            />
                        ))}
                    </div>
                )}
                
                <textarea
                    ref={textareaRef}
                    defaultValue={value}
                    onInput={handleInput}
                    onBlur={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onPaste={hookDisableFileUpload ? undefined : handlePaste}
                    placeholder={placeholder}
                    className="w-full text-sm p-0.5 bg-transparent text-foreground placeholder-muted-foreground border-none focus:outline-none resize-none overflow-y-auto scrollbar-thin"
                    rows={rows}
                    style={{ minHeight: `${rows * 20}px` }}
                />

                <div className="flex items-center justify-between mt-0.5">
                    {/* 左侧操作按钮 */}
                    <div className="flex items-center justify-start ml-0.5 gap-2">
                        {showDeepThinking && (
                            <ToggleActionButton
                                icon={<Lightbulb className="w-4 h-4" />}
                                label="深度思考"
                                tooltip="深度思考，用于处理复杂问题！"
                                isToggled={covsetting.deepthinking}
                                onToggle={switchDeepThinking}
                            />
                        )}

                        {showWebSearch && (
                            <ToggleActionButton
                                icon={<Search className="w-4 h-4" />}
                                label="联网搜索"
                                tooltip="联网搜索，从网络中搜寻答案增强搜索结果！"
                                isToggled={covsetting.websearch}
                                onToggle={switchWebSearch}
                            />
                        )}
                    </div>

                    {/* 右侧操作按钮 */}
                    <div className="flex items-center gap-2 justify-end">
                        {showBulb && (
                            <ChatInputButton
                                onClick={onBulbClick}
                                icon={<Lightbulb className="w-4 h-4" />}
                                label="深度协同，多智能体协同工作"
                            />
                        )}
                        {showAttach && !hookDisableFileUpload && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        onClick={triggerFileInput}
                                        variant="iconOnly"
                                        size="sm"
                                        disabled={attachments.length >= hookMaxFiles}
                                        className="h-8 w-8 p-0"
                                    >
                                        <Paperclip className="w-4 h-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>上传附件</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                        {
                            showVoiceRecognition && (
                                <VoiceRecognition
                                    size='sm'
                                    onTextRecognized={handleTextRecognized}
                                    onError={handleVoiceError}
                                />
                            )
                        }

                        {showSend && (
                            <>
                                {isSend ? (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                onClick={stopSend}
                                                variant="primary"
                                                size="sm"
                                                className="size-9 p-0 bg-primary hover:bg-primary/90 border-0 shadow-sm"
                                            >
                                                <Pause className="size-4 text-primary-foreground" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>停止生成</p>
                                        </TooltipContent>
                                    </Tooltip>
                                ) : (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                onClick={handleSend}
                                                variant="primary"
                                                size="sm"
                                                disabled={!value.trim() && attachments.length === 0}
                                                className={cn(
                                                    "size-9 p-0 border-0 shadow-sm",
                                                    (!value.trim() && attachments.length === 0) 
                                                        ? 'cursor-not-allowed hover:bg-primary/90 opacity-50'
                                                        : 'hover:bg-primary/90'
                                                )}
                                            >   
                                                <Send className={cn(
                                                    "size-5",
                                                    (!value.trim() && attachments.length === 0) 
                                                        ? 'text-primary-foreground'
                                                        : 'text-primary-foreground'
                                                )} />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{(!value.trim() && attachments.length === 0) ? "请输入内容或上传附件" : "发送"}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
            
            {/* 文件预览模态框 */}
            {currentPreviewFile && (
                <div className="z-50">
                    <FilePreviewModal
                        file={currentPreviewFile.file}
                        url={currentPreviewFile.url}
                        filename={currentPreviewFile.filename}
                        size={currentPreviewFile.size}
                        mime_type={currentPreviewFile.mime_type}
                        visible={filePreviewVisible}
                        onClose={closePreview}
                    />
                </div>
            )}
        </TooltipProvider>
    );
};

export default ChatInput;