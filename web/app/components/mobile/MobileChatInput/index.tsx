import React, { useRef, useEffect, useCallback } from 'react';
import {
    Lightbulb,
    Paperclip,
    Send,
    Search,
    Pause,
    Grid3X3,
} from 'lucide-react';
import {  message } from 'antd';
import { defaultAcceptedFileTypes } from '@/models/filestype';
import ToggleActionButton from './toggle-action-button';
import { debounce } from 'lodash-es';
import { Attachment, UploadProgress } from '@/models/attachment';
import { MessageFile } from '@/models/messages';
import { fileToBase64, getFileType } from '@/utils/file';
import { uploadFile } from '@/service/agents/chat';
import { createAttachment } from '@/utils/attachments';
import { AttachmentCard } from '../../base/attachment-card';
import VoiceRecognition from '../../base/voice-recognition';
import toast from 'react-hot-toast';
import { Button } from '../../ui/button';
import cn from '@/utils/classnames';

interface ChatInputButtonProps {
    onClick: () => void;
    icon: React.ReactNode;
    className?: string;
    label?: string;
    disabled?: boolean;
}

const ChatInputButton: React.FC<ChatInputButtonProps> = ({
    onClick,
    icon,
    className,
    disabled = false,
}) => {
    return (
            <Button
                variant="iconOnly"
                size="sm"
                onClick={onClick}
                disabled={disabled}
                className={`flex items-center justify-center transition-colors ${className || ''
                    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                {icon}
            </Button>
    );
};

interface ChatInputProps {
    value: string;
    attachments: Attachment[];
    setAttachments: (attachments: Attachment[] | any) => void;
    onChange: (value: string) => void;
    onSend: () => void;
    onShowAgentsClick?: () => void;
    onAttachClick?: () => void;
    onDeepThinkingToggle?: (checked: boolean) => void;
    onWebSearchToggle?: (checked: boolean) => void;
    showDeepThinking?: boolean;
    showWebSearch?: boolean;
    isDeepThinking?: boolean;
    isWebSearch?: boolean;
    showAgents?: boolean;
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

const MobileChatInput: React.FC<ChatInputProps> = ({
    value = '',
    attachments = [],
    setAttachments = () => { },
    onChange = () => { },
    onSend = () => { },
    onShowAgentsClick = () => { },
    isDeepThinking = true,
    isWebSearch = false,
    onDeepThinkingToggle = () => { },
    onWebSearchToggle = () => { },
    showDeepThinking = true,
    showWebSearch = true,
    showAgents = false,
    showAttach = true,
    showSend = true,
    showVoiceRecognition = true,
    placeholder = '随时随地智问南狮，做您的好帮手',
    className = '',
    rows = 2,
    maxRows = 6,
    isSend = false,
    acceptedFileTypes = defaultAcceptedFileTypes,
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
    const [messageApi, contextHolder] = message.useMessage();

    // 语音识别处理函数
    const handleTextRecognized = (text: string) => {
        if (text.trim()) {
            // 将识别的文本添加到当前输入值中
            const currentValue = textareaRef.current?.value || '';
            const newValue = currentValue + (currentValue ? ' ' : '') + text.trim();
            onChange(newValue);
            if (textareaRef.current) {
                textareaRef.current.value = newValue;
                adjustTextareaHeight();
            }
        }
    };

    const handleVoiceError = (error: string) => {
        toast.error(error);
    };

    // Adjust textarea height based on content
    const adjustTextareaHeight = useCallback(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const newHeight = Math.min(textareaRef.current.scrollHeight, maxRows * 24);
            textareaRef.current.style.height = `${newHeight}px`;
        }
    }, [maxRows]);

    const debouncedOnChange = debounce(
        (newValue: string) => {
            onChange(newValue);
        }, 100)

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        adjustTextareaHeight();
        debouncedOnChange(e.target.value); // 防抖更新
    };

    useEffect(() => {
        adjustTextareaHeight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [attachments]);

    // 添加发送后清空输入框的逻辑，与电脑端保持一致
    useEffect(() => {
        if (isSend) {
            if (textareaRef.current) {
                textareaRef.current.value = '';
                // 重新调整高度
                adjustTextareaHeight();
            }
        }
    }, [isSend,adjustTextareaHeight]);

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
            }, 0);
        }
    };


    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (disableFileUpload) return; // Skip if file upload is disabled
        
        if (e.target.files && e.target.files.length > 0) {
            await processFiles(e.target.files);
        }
        // Reset file input
        if (e.target) {
            e.target.value = '';
        }
    };

    // 文件上传校验
    const validateFile = (file: File): boolean => {
        if (disableFileUpload) return false; // Skip validation if file upload is disabled
        
        const allowedTypes = acceptedFileTypes.split(',');

        // Check file type
        const isValidType = allowedTypes.some(type => {
            if (type.startsWith('.')) {
                return file.name.toLowerCase().endsWith(type);
            }

            if (type.endsWith('/*')) {
                const mainType = type.split('/')[0];
                return file.type.startsWith(mainType);
            }
            return file.type === type;
        });

        if (!isValidType) {
            messageApi.error(`文件 ${file.name} 类型不被支持`);
            return false;
        }

        // Check file size
        if (file.size > 1024 * 1024 * maxFileSizeMB) {
            messageApi.error(`文件 ${file.name} 大小超过${maxFileSizeMB}MB限制`);
            return false;
        }

        return true;
    };

    const validateAndProcessFiles = async (files: FileList | File[]): Promise<Attachment[]> => {
        if (disableFileUpload) return []; // Skip if file upload is disabled
        
        const validFiles: File[] = [];
        
        // 验证文件
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            if (validateFile(file)) {
                validFiles.push(file);
            }
        }
        
        // 检查文件数量限制
        if (attachments.length + validFiles.length > maxFiles) {
            messageApi.error(`最多只能上传${maxFiles}个文件`);
            return [];
        }
        
        // 处理文件为附件格式
        const newAttachments: Attachment[] = [];
        for (const file of validFiles) {
            try {
                const attachment = await createAttachment(file);
                newAttachments.push(attachment);
            } catch {
                messageApi.error('处理文件失败');
            }
        }
        return newAttachments;
    };

    const updateAttachmentStatus = (index: number, progress: UploadProgress) => {
        setAttachments((prev: any[]) => prev.map((item: any, i: number) => 
            i === index ? { ...item, uploadProgress: progress } : item
        ));
    };

    const uploadAttachment = async (file: File, attachmentIndex: number): Promise<MessageFile | null> => {
        if (disableFileUpload) return null; // Skip upload if file upload is disabled
        
        // 更新状态为上传中
        const total = file.size;
        updateAttachmentStatus(attachmentIndex, {
            loaded: 0,
            total: total,
            status: 'uploading'
        });

        try {
            const response = await uploadFile(file, appId, appType);

            if (response && response.id) {
                // 更新状态为完成
                updateAttachmentStatus(attachmentIndex, {
                    loaded: total,
                    total: total,
                    status: 'completed',
                    uploadId: response.id
                });

                return {
                    type: getFileType(file),
                    transfer_method: 'local_file',
                    id: response.id,
                    filename: file.name,
                    size: file.size,
                    mime_type: file.type,
                    belongs_to: 'user',
                    url: getFileType(file) === 'image' ? await fileToBase64(file) : ''
                };
            }

            throw new Error('上传失败');
        } catch  {
            updateAttachmentStatus(attachmentIndex, {
                loaded: 0,
                total: file.size,
                status: 'failed'
            });
            messageApi.error(`文件 ${file.name} 上传失败`);
            return null;
        }
    };    
    
    // 优化后的文件处理入口
    const processFiles = async (files: FileList | File[]) => {
        if (disableFileUpload) return; // Skip if file upload is disabled
    
        const newAttachments = await validateAndProcessFiles(files);
        if (newAttachments.length === 0) return;
    
        // 更新状态
        const updatedAttachments = [...attachments, ...newAttachments];
        setAttachments(updatedAttachments);
    
        // 获取所有待上传附件的原始索引
        const pendingIndices = updatedAttachments
            .map((a, index) => ({ a, index }))
            .filter(({ a }) => a.uploadProgress?.status === 'pending')
            .map(({ index }) => index);
    
        // 并行上传
        const uploadResults = await Promise.all(
            pendingIndices.map(async (originalIndex) => {
                const attachment = updatedAttachments[originalIndex];
                if (attachment.file) {
                    return await uploadAttachment(attachment.file, originalIndex);
                }
                return null;
            })
        );
    
        // 处理上传结果
        const successfulUploads = uploadResults.filter(Boolean) as MessageFile[];
        if (successfulUploads.length > 0) {
            onFilesUploaded(successfulUploads);
        }
    };
    
    const removeAttachment = (index: number) => {
        const newAttachments = [...attachments];
        newAttachments.splice(index, 1);
        setAttachments(newAttachments);
    };



    const triggerFileInput = () => {
        if (disableFileUpload) return; // Skip if file upload is disabled
        
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };





    

    return (
        <>
            {contextHolder}
            <div 
                ref={containerRef}
                className={`rounded-2xl bg-input border border-solid border-border p-3 relative transition-colors ${className}`}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    multiple
                    accept={acceptedFileTypes}
                    style={{ display: 'none' }}
                />
                
                {/* 附件预览 */}
                {!disableFileUpload && attachments.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-2">
                        {attachments.map((attachment, index) => (
                            <AttachmentCard 
                                attachment={attachment}
                                index={index}
                                removeAttachment={removeAttachment}
                                key={index}
                                showRemoveButton={true}
                                showTip={false}
                            />
                        ))}
                    </div>
                )}

                <textarea
                    ref={textareaRef}
                    defaultValue={value}
                    onInput={handleInput}
                    onBlur={(e) => onChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="w-full text-sm p-0.5 bg-transparent text-foreground placeholder-muted-foreground border-none focus:outline-none resize-none overflow-y-auto scrollbar-none"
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
                                isToggled={isDeepThinking}
                                onToggle={onDeepThinkingToggle}
                            />
                        )}

                        {showWebSearch && (
                            <ToggleActionButton
                                icon={<Search className="w-4 h-4" />}
                                label="联网搜索"
                                isToggled={isWebSearch}
                                onToggle={onWebSearchToggle}
                            />
                        )}
                    </div>

                    {/* 右侧操作按钮 */}
                    <div className="flex items-center gap-2 justify-end">
                        {showAgents && (
                            <ChatInputButton
                                onClick={onShowAgentsClick}
                                icon={<Grid3X3 className="w-4 h-4" />}
                            />
                        )}
                        {showAttach && !disableFileUpload && (
                            <ChatInputButton
                                onClick={triggerFileInput}
                                icon={<Paperclip className="w-4 h-4" />}
                                label="上传附件"
                                disabled={attachments.length >= maxFiles}
                            />
                        )}
                        {showVoiceRecognition && (
                            <VoiceRecognition
                                size='sm'
                                onTextRecognized={handleTextRecognized}
                                onError={handleVoiceError}
                            />
                        )}
                        {showSend && (
                            <>
                                {isSend ? (
                                        <button
                                            onClick={stopSend}
                                            className="size-9 p-0 bg-primary hover:bg-primary/90 rounded-md flex items-center justify-center transition-all"
                                        >
                                            <Pause className="size-4 text-primary-foreground" />
                                        </button>
                                ) : (
                                <Button
                                    onClick={handleSend}
                                    variant="primary"
                                    size="sm"
                                    disabled={!value.trim() && attachments.length === 0}
                                    className={cn(
                                        "size-8 p-0 border-0 shadow-sm",
                                        (!value.trim() && attachments.length === 0) 
                                            ? 'cursor-not-allowed hover:bg-primary/90 opacity-50'
                                            : 'hover:bg-primary/90'
                                    )}
                                >   
                                    <Send className={cn(
                                        "size-4",
                                        (!value.trim() && attachments.length === 0) 
                                            ? 'text-primary-foreground'
                                            : 'text-primary-foreground'
                                    )} />
                                </Button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

        </>
    );
};

export default MobileChatInput;