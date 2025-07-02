import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { debounce } from 'lodash-es';
import { Attachment, UploadProgress } from '@/models/attachment';
import { MessageFile } from '@/models/messages';
import { getFileType } from '@/utils/file';
import { uploadFile } from '@/service/agents/chat';
import { createAttachment } from '@/utils/attachments';
import { showError } from '@/utils/toast';
import { defaultAcceptedFileTypes } from '@/models/filestype';

interface UseFileUploadOptions {
    appId: string;
    appType: string;
    attachments: Attachment[];
    setAttachments: (attachments: Attachment[] | ((prev: Attachment[]) => Attachment[])) => void;
    maxFileSizeMB?: number;
    maxFiles?: number;
    acceptedFileTypes?: string;
    onFilesUploaded?: (files: MessageFile[]) => void;
    disableFileUpload?: boolean;
}

export const useFileUpload = ({
    appId,
    appType,
    attachments,
    setAttachments,
    maxFileSizeMB = 10,
    maxFiles = 8,
    acceptedFileTypes = defaultAcceptedFileTypes,
    onFilesUploaded = () => { },
    disableFileUpload = false,
}: UseFileUploadOptions) => {

    const [isDragging, setIsDragging] = useState(false);
    const dragCounterRef = useRef(0);
    const dragTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const blobUrlsRef = useRef<Map<string, string>>(new Map()); // 存储blob URL映射

    // 创建blob URL
    const createBlobUrl = useCallback((file: File): string => {
        const blobUrl = URL.createObjectURL(file);
        const fileId = `${file.name}-${file.size}-${file.lastModified}`;
        blobUrlsRef.current.set(fileId, blobUrl);
        return blobUrl;
    }, []);

    // 释放blob URL
    const revokeBlobUrl = useCallback((fileId: string) => {
        const blobUrl = blobUrlsRef.current.get(fileId);
        if (blobUrl) {
            URL.revokeObjectURL(blobUrl);
            blobUrlsRef.current.delete(fileId);
        }
    }, []);

    // 清理所有blob URL
    const cleanupAllBlobUrls = useCallback(() => {
        blobUrlsRef.current.forEach((blobUrl) => {
            URL.revokeObjectURL(blobUrl);
        });
        blobUrlsRef.current.clear();
    }, []);

    // 文件验证
    const validateFile = useCallback((file: File): boolean => {
        if (disableFileUpload) {
            return false;
        }

        const allowedTypes = acceptedFileTypes.split(',');

        // 检查文件类型
        const isValidType = allowedTypes.some(type => {
            const trimmedType = type.trim();
            if (trimmedType.startsWith('.')) {
                return file.name.toLowerCase().endsWith(trimmedType);
            }

            if (trimmedType.endsWith('/*')) {
                const mainType = trimmedType.split('/')[0];
                return file.type.startsWith(mainType);
            }
            return file.type === trimmedType;
        });

        if (!isValidType) {
            showError(`文件 ${file.name} 类型不被支持`);
            return false;
        }

        // 检查文件大小
        const maxSizeBytes = 1024 * 1024 * maxFileSizeMB;
        if (file.size > maxSizeBytes) {
            showError(`文件 ${file.name} 大小超过${maxFileSizeMB}MB限制`);
            return false;
        }

        return true;
    }, [disableFileUpload, acceptedFileTypes, maxFileSizeMB]);

    // 验证并处理文件
    const validateAndProcessFiles = useCallback(async (files: FileList | File[]): Promise<Attachment[]> => {
        if (disableFileUpload) return [];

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
            showError(`最多只能上传${maxFiles}个文件`);
            return [];
        }

        // 处理文件为附件格式
        const newAttachments: Attachment[] = [];
        for (const file of validFiles) {
            try {
                const blobUrl = createBlobUrl(file);
                const attachment = await createAttachment(file);
                // 添加blob URL到附件对象，保留文件引用用于上传
                newAttachments.push({
                    ...attachment,
                    url: blobUrl,
                    fileId: `${file.name}-${file.size}-${file.lastModified}`,
                    // 保留file对象用于上传
                    file: file
                });
            } catch {
                showError('处理文件失败');
            }
        }
        return newAttachments;
    }, [disableFileUpload, validateFile, attachments.length, maxFiles, createBlobUrl]);

    // 更新附件状态
    const updateAttachmentStatus = useCallback((index: number, progress: UploadProgress) => {
        setAttachments((prevAttachments: Attachment[]) => {
            return prevAttachments.map((item: Attachment, i: number) =>
                i === index ? { ...item, uploadProgress: progress } : item
            );
        });
    }, [setAttachments]);

    // 上传单个附件
    const uploadAttachment = useCallback(async (file: File, attachmentIndex: number): Promise<MessageFile | null> => {
        if (disableFileUpload) return null;

        // 更新状态为上传中
        const total = file.size;
        updateAttachmentStatus(attachmentIndex, {
            loaded: 0,
            total: total,
            status: 'uploading'
        });

        try {
            const response = await uploadFile(file, appId, appType, (progressEvent) => {
                updateAttachmentStatus(attachmentIndex, {
                    loaded: progressEvent.loaded,
                    total: total,
                    status: 'uploading'
                });
            });

            // 更新状态为完成
            updateAttachmentStatus(attachmentIndex, {
                loaded: total,
                total: total,
                status: 'completed',
                uploadId: response.id
            });

            const blobUrl = createBlobUrl(file);
            return {
                type: getFileType(file),
                transfer_method: 'local_file',
                id: response.id,
                filename: file.name,
                size: file.size,
                mime_type: file.type,
                belongs_to: 'user',
                url: blobUrl
            };
        } catch {
            updateAttachmentStatus(attachmentIndex, {
                loaded: 0,
                total: file.size,
                status: 'failed'
            });
            showError(`文件 ${file.name} 上传失败`);
            return null;
        }
    }, [disableFileUpload, updateAttachmentStatus, appId, appType, createBlobUrl]);

    // 处理文件入口
    const processFiles = useCallback(async (files: FileList | File[]) => {
        if (disableFileUpload) return;

        const newAttachments = await validateAndProcessFiles(files);
        if (newAttachments.length === 0) return;

        // 更新状态
        const updatedAttachments = [...attachments, ...newAttachments];
        setAttachments(updatedAttachments);

        // 并行上传新添加的附件
        const uploadResults = await Promise.all(
            newAttachments.map(async (attachment, index) => {
                const attachmentIndex = attachments.length + index; // 计算正确的附件索引
                const file = attachment.file;
                if (file) {
                    return await uploadAttachment(file, attachmentIndex);
                }
                return null;
            })
        );

        // 处理上传结果
        const successfulUploads = uploadResults.filter(Boolean) as MessageFile[];
        if (successfulUploads.length > 0) {
            onFilesUploaded(successfulUploads);
        }
    }, [disableFileUpload, validateAndProcessFiles, attachments, setAttachments, uploadAttachment, onFilesUploaded]);

    // 移除附件
    const removeAttachment = useCallback((index: number) => {
        const attachment = attachments[index];
        // 释放对应的blob URL
        if (attachment.fileId) {
            revokeBlobUrl(attachment.fileId);
        }
        
        const newAttachments = [...attachments];
        newAttachments.splice(index, 1);
        setAttachments(newAttachments);
    }, [attachments, setAttachments, revokeBlobUrl]);

    // 清理拖拽状态的防抖函数
    const debouncedSetDraggingFalse = useMemo(
        () => debounce(() => {
            if (dragCounterRef.current === 0) {
                setIsDragging(false);
            }
        }, 200),
        []
    );

    // 清理定时器和blob URL
    useEffect(() => {
        return () => {
            if (dragTimeoutRef.current) {
                clearTimeout(dragTimeoutRef.current);
            }
            debouncedSetDraggingFalse.cancel();
            cleanupAllBlobUrls();
        };
    }, [debouncedSetDraggingFalse, cleanupAllBlobUrls]);

    // 拖拽处理（使用防抖优化）
    const dragHandlers = {
        onDragEnter: useCallback((e: React.DragEvent) => {
            if (disableFileUpload) return;
            e.preventDefault();
            e.stopPropagation();

            // 增加拖拽计数器
            dragCounterRef.current += 1;

            // 清除之前的定时器
            if (dragTimeoutRef.current) {
                clearTimeout(dragTimeoutRef.current);
                dragTimeoutRef.current = null;
            }

            // 立即设置拖拽状态
            if (!isDragging) {
                setIsDragging(true);
            }
        }, [disableFileUpload, isDragging]),

        onDragLeave: useCallback((e: React.DragEvent, containerRef: React.RefObject<HTMLDivElement | null>) => {
            if (disableFileUpload) return;
            e.preventDefault();
            e.stopPropagation();

            // 减少拖拽计数器
            dragCounterRef.current -= 1;

            const relatedTarget = e.relatedTarget as Node;

            // 检查是否真的离开了容器
            if (!containerRef.current?.contains(relatedTarget)) {
                // 使用防抖延迟取消拖拽状态
                dragTimeoutRef.current = setTimeout(() => {
                    if (dragCounterRef.current <= 0) {
                        dragCounterRef.current = 0;
                        setIsDragging(false);
                    }
                }, 50);
            }
        }, [disableFileUpload]),

        onDragOver: useCallback((e: React.DragEvent) => {
            if (disableFileUpload) return;
            e.preventDefault();
            e.stopPropagation();
        }, [disableFileUpload]),

        onDrop: useCallback((e: React.DragEvent) => {
            if (disableFileUpload) return;
            e.preventDefault();
            e.stopPropagation();

            // 重置拖拽状态
            dragCounterRef.current = 0;
            setIsDragging(false);

            // 清除定时器
            if (dragTimeoutRef.current) {
                clearTimeout(dragTimeoutRef.current);
                dragTimeoutRef.current = null;
            }

            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                processFiles(e.dataTransfer.files);
            }
        }, [disableFileUpload, processFiles])
    };

    // 粘贴处理
    const handlePaste = useCallback(async (e: React.ClipboardEvent) => {
        if (disableFileUpload) return;

        const items = e.clipboardData.items;
        const files: File[] = [];

        for (let i = 0; i < items.length; i++) {
            if (items[i].kind === 'file') {
                const file = items[i].getAsFile();
                if (file) files.push(file);
            }
        }

        if (files.length > 0) {
            await processFiles(files);
        }
    }, [disableFileUpload, processFiles]);

    return {
        isDragging,
        processFiles,
        removeAttachment,
        dragHandlers,
        handlePaste,
        maxFiles,
        disableFileUpload
    };
}; 