'use client'
import { Attachment } from '@/models/attachment';
import { ConversationSetting } from '@/models/conversations';
import {DocumentType,AudioType, CustomType, ImageType, VideoType } from '@/models/filestype';
import { MessageFile } from '@/models/messages';
import React, { createContext, useContext, useState, useCallback } from 'react';


interface ChatInputContextState {
    value: string;
    setValue: (value: string) => void;
    attachments: Attachment[];
    covsetting: ConversationSetting;
    setAttachments: (attachments: Attachment[] | ((prev: Attachment[]) => Attachment[])) => void;
    addAttachment: (attachment: Attachment) => void;
    removeAttachment: (index: number) => void;
    clearInput: () => void;
    isSend : boolean;
    setIsSend : (isSend : boolean) => void
    switchDeepThinking : (deepthinking : boolean) => void,
    switchWebSearch : (websearch : boolean) => void
    transformMessageFiles: () => TransformedAttachment[];
    transformShowMessageFiles:  () => MessageFile[];
}








type TransferMethod = 'remote_url' | 'local_file';

type TransformedAttachment = {
    type: 'document' | 'image' | 'audio' | 'video' | 'custom';
    transfer_method: TransferMethod;
    url?: string; // 仅当 transfer_method 为 'remote_url' 时
    upload_file_id?: string; // 仅当 transfer_method 为 'local_file' 时
};




const ChatInputContext = createContext<ChatInputContextState | undefined>(undefined);

interface ChatInputProviderProps {
    children: React.ReactNode;
    initialValue?: string;
    initialAttachments?: Attachment[];
}

export const ChatInputProvider: React.FC<ChatInputProviderProps> = ({ 
    children, 
    initialValue = '',
    initialAttachments = []
}) => {
    const [value, setValue] = useState<string>(initialValue);
    const [attachments, setAttachments] = useState<Attachment[]>(initialAttachments);
    const [isSend, setIsSend] = useState(false);
    const [covsetting, setCovsetting] = useState<ConversationSetting>({deepthinking : false,websearch: false});

    //只作为文件上传时使用
    const transformMessageFiles = (): TransformedAttachment[] => {
        return attachments
            // 先过滤掉上传失败的文件
            .filter(attachment => 
                !attachment.uploadProgress || 
                attachment.uploadProgress.status !== 'failed'
            )
            // 然后转换剩余的附件
            .map(attachment => {
                // 获取文件扩展名并转为大写
                const ext = attachment.name.split('.').pop()?.toUpperCase() as DocumentType | ImageType | AudioType | VideoType | CustomType;
                
                // 确定文件类型
                let fileType = 'custom';
                
                const documentTypes: DocumentType[] = ['TXT', 'MD', 'MARKDOWN', 'PDF', 'HTML', 'XLSX', 'XLS', 'DOCX', 'CSV', 'EML', 'MSG', 'PPTX', 'PPT', 'XML', 'EPUB'];
                const imageTypes: ImageType[] = ['JPG', 'JPEG', 'PNG', 'GIF', 'WEBP', 'SVG'];
                const audioTypes: AudioType[] = ['MP3', 'M4A', 'WAV', 'WEBM', 'AMR'];
                const videoTypes: VideoType[] = ['MP4', 'MOV', 'MPEG', 'MPGA'];
                
                if (documentTypes.includes(ext as DocumentType)) {
                    fileType = 'document';
                } else if (imageTypes.includes(ext as ImageType)) {
                    fileType = 'image';
                } else if (audioTypes.includes(ext as AudioType)) {
                    fileType = 'audio';
                } else if (videoTypes.includes(ext as VideoType)) {
                    fileType = 'video';
                } else {
                    fileType = 'custom';
                }
                
                // 确定传递方式
                const transfer_method: TransferMethod = attachment.uploadProgress ? 'local_file' : 'remote_url';
                
                const result: TransformedAttachment = {
                    type: fileType as 'document' | 'image' | 'audio' | 'video' | 'custom',
                    transfer_method ,
                    upload_file_id: attachment.uploadProgress?.uploadId,
                };
                
                // 根据传递方式设置不同字段
                if (transfer_method === 'remote_url') {
                    result.url = attachment.url;
                } else if (transfer_method === 'local_file' && attachment.uploadProgress?.uploadId) {
                    result.upload_file_id = attachment.uploadProgress.uploadId;
                }
                
                return result;
            });
    };


    const transformShowMessageFiles = (): MessageFile[] => {
        return attachments
            // 过滤掉上传失败的文件
            .filter(attachment => 
                !attachment.uploadProgress || 
                attachment.uploadProgress.status !== 'failed'
            )
            // 转换为目标格式
            .map(attachment => {
                // 获取 MIME 类型（优先用 attachment.mimeType，否则手动解析）
                const mime_type = attachment.mimeType || getMimeTypeFromExtension(attachment.name);
                
                return {
                    id: attachment.uploadProgress?.uploadId || 'temp-preview'+Date.now(),
                    type: mime_type.startsWith('image/') ? 'image' : 'file',
                    url: attachment.url,
                    belongs_to: 'user',
                    filename: attachment.name,
                    file: attachment.file, // 可能为undefined，但保持兼容性
                    size: attachment.fileSize || attachment.uploadProgress?.total || 0,
                    mime_type,
                };
            });
    };
    
    // 辅助函数：根据文件名后缀猜测 MIME 类型（和之前一样）
    const getMimeTypeFromExtension = (filename: string): string => {
        const extension = filename.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'jpg':
            case 'jpeg':
                return 'image/jpeg';
            case 'png':
                return 'image/png';
            case 'gif':
                return 'image/gif';
            case 'pdf':
                return 'application/pdf';
            case 'docx':
                return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
            case 'txt':
                return 'text/plain';
            case 'md':
            case 'markdown':
                return 'text/markdown';
            case 'xlsx':
                return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
            case 'xls':
                return 'application/vnd.ms-excel';
            default:
                return 'application/octet-stream';
        }
    };


    const switchDeepThinking = useCallback((deepthinking : boolean) => {
        setCovsetting(prev => ({...prev,deepthinking}));
    }, []);

    const switchWebSearch = useCallback((websearch : boolean) => {
        setCovsetting(prev => ({...prev,websearch}));
    }, []);

    const addAttachment = useCallback((attachment: Attachment) => {
        setAttachments(prev => [...prev, attachment]);
    }, []);

    const removeAttachment = useCallback((index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    }, []);

    const clearInput = useCallback(() => {
        setValue('');
        setAttachments([]);
        setIsSend(false);
    }, []);

    return (
        <ChatInputContext.Provider value={{ 
            value, 
            setValue, 
            covsetting,
            attachments, 
            setAttachments,
            addAttachment,
            removeAttachment,
            clearInput,
            isSend, 
            setIsSend,
            switchDeepThinking,
            switchWebSearch,
            transformMessageFiles,
            transformShowMessageFiles
        }}>
            {children}
        </ChatInputContext.Provider>
    );
};

export const useChatInput = () => {
    const context = useContext(ChatInputContext);
    if (!context) {
        throw new Error('useChatInput must be used within a ChatInputProvider');
    }
    return context;
};