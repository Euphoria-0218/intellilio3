import React, { memo, useCallback, useEffect } from 'react';
import { Button } from '@/app/components/ui/button';
import { Download, X } from 'lucide-react';
import FileIcon from '../base/file-icons';
import ImageView from '../base/image-view';
import { createPortal } from 'react-dom';

// 导入分离的预览组件
import PdfPreview from './pdf-preview';
import ExcelPreview from './excel-preview';
import DocxPreview from './docx-preview';
import TextPreview from './text-preview';
import MdPreview from './md-preview';
import PptxPreview from './pptx-preview';

interface FilePreviewModalProps {
    filename?: string;
    url?: string;
    file?: File;
    size?: number;
    mime_type?: string;
    visible: boolean;
    onClose: () => void;
}

const LARGE_FILE_THRESHOLD = 10 * 1024 * 1024;

const FilePreviewModal: React.FC<FilePreviewModalProps> = memo(({
    filename,
    url,
    file,
    size,
    mime_type,
    visible,
    onClose
}) => {
    // 阻止背景滚动
    useEffect(() => {
        if (visible) {
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = 'unset';
            };
        }
    }, [visible]);

    const getFileUrl = useCallback((): string => {
        return url || '';
    }, [url]);

    const getFileName = useCallback((): string => {
        return filename || file?.name || url?.split('/').pop() || 'Untitled';
    }, [filename, file, url]);

    const getFileExtension = useCallback((): string => {
        const fileName = getFileName();
        return fileName.split('.').pop()?.toLowerCase() || '';
    }, [getFileName]);

    const formatFileSize = useCallback((bytes?: number): string => {
        if (!bytes || bytes === 0) return '';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
    }, []);

    const isTextFile = useCallback((mimeType?: string): boolean => {
        return !!mimeType && (
            mimeType.startsWith('text/') ||
            mimeType === 'application/json' ||
            mimeType === 'application/xml'
        );
    }, []);

    const isMarkdownFile = useCallback((mimeType?: string, fileName?: string): boolean => {
        const result = (!!mimeType && mimeType === 'text/markdown') || 
               (!!fileName && fileName.toLowerCase().endsWith('.md'));
        return result;
    }, []);

    const isExcelFile = useCallback((mimeType?: string): boolean => {
        return !!mimeType && (
            mimeType === 'application/vnd.ms-excel' ||
            mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
    }, []);

    const isWordFile = useCallback((mimeType?: string): boolean => {
        return !!mimeType && (
            mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
    }, []);

    const isPowerPointFile = useCallback((mimeType?: string): boolean => {
        return !!mimeType && (
            mimeType === 'application/vnd.ms-powerpoint' ||
            mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        );
    }, []);

    const handleDownload = useCallback(async () => {
        try {
            const fileUrl = getFileUrl();
            const fileName = getFileName();
            
            if (!fileUrl) return;
            
            const response = await fetch(fileUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
            
        } catch {
            // Error handling
        }
    }, [getFileUrl, getFileName]);

    if (!visible) return null;

    const fileUrl = getFileUrl();
    const fileName = getFileName();
    const fileExtension = getFileExtension();

    // 渲染内容的函数
    const renderModalContent = () => {
        // 如果没有有效的文件URL，显示错误状态
        if (!fileUrl) {
            return (
                <div className="fixed inset-0 z-[9999] bg-app flex flex-col" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
                    <div className="flex items-center justify-between p-4 border-b border-border bg-card shadow-sm">
                        <div className="flex items-center gap-3">
                            <FileIcon extension={fileExtension} className="w-6 h-6" />
                            <h2 className="text-lg font-semibold text-foreground">{fileName}</h2>
                        </div>
                        <Button variant="outline" size="sm" onClick={onClose} className="border-border hover:bg-accent hover:border-primary/20">
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                    <div className="flex-1 flex items-center justify-center bg-secondary/30">
                        <div className="text-center bg-card p-8 rounded-lg shadow-lg max-w-md">
                            <FileIcon extension={fileExtension} className="w-16 h-16 mb-4 mx-auto opacity-50" />
                            <h3 className="text-lg font-semibold mb-2 text-foreground">{fileName}</h3>
                            <p className="text-muted-foreground">文件无法预览</p>
                        </div>
                    </div>
                </div>
            );
        }

        // 文件过大检查
        if (size && size > LARGE_FILE_THRESHOLD) {
            return (
                <div className="fixed inset-0 z-[9999] bg-app flex flex-col" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
                    <div className="flex items-center justify-between p-4 border-b border-border bg-card shadow-sm">
                        <div className="flex items-center gap-3">
                            <FileIcon extension={fileExtension} className="w-6 h-6" />
                            <h2 className="text-lg font-semibold text-foreground">{fileName}</h2>
                        </div>
                        <Button variant="outline" size="sm" onClick={onClose} className="border-border hover:bg-accent hover:border-primary/20">
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                    <div className="flex-1 flex items-center justify-center bg-secondary/30">
                        <div className="text-center bg-card p-8 rounded-lg shadow-lg max-w-md">
                            <FileIcon extension={fileExtension} className="w-16 h-16 mb-4 mx-auto opacity-50" />
                            <h3 className="text-lg font-semibold mb-2 text-foreground">{fileName}</h3>
                            <p className="text-muted-foreground mb-4">文件过大无法预览 ({formatFileSize(size)})</p>
                            <Button onClick={handleDownload} variant="outline" className="border-border hover:bg-accent">
                                <Download className="w-4 h-4 mr-2" />
                                下载文件
                            </Button>
                        </div>
                    </div>
                </div>
            );
        }

        // PDF 预览
        if (mime_type === 'application/pdf') {
            return (
                <PdfPreview
                    url={fileUrl}
                    filename={fileName}
                    onClose={onClose}
                    onDownload={handleDownload}
                />
            );
        }

        // Word 文档预览
        if (isWordFile(mime_type)) {
            return (
                <DocxPreview
                    url={fileUrl}
                    filename={fileName}
                    onClose={onClose}
                    onDownload={handleDownload}
                />
            );
        }

        // Excel 预览
        if (isExcelFile(mime_type)) {
            return (
                <ExcelPreview
                    url={fileUrl}
                    file={file}
                    filename={fileName}
                    onClose={onClose}
                    onDownload={handleDownload}
                />
            );
        }

        // PowerPoint 预览
        if (isPowerPointFile(mime_type)) {
            return (
                <PptxPreview
                    url={fileUrl}
                    filename={fileName}
                    onClose={onClose}
                    onDownload={handleDownload}
                />
            );
        }

        // Markdown 预览
        if (isMarkdownFile(mime_type, fileName)) {
            return (
                <MdPreview
                    url={fileUrl}
                    file={file}
                    filename={fileName}
                    onClose={onClose}
                    onDownload={handleDownload}
                />
            );
        }

        // 文本文件预览
        if (isTextFile(mime_type)) {
            return (
                <TextPreview
                    url={fileUrl}
                    file={file}
                    filename={fileName}
                    onClose={onClose}
                    onDownload={handleDownload}
                />
            );
        }

        // 图片预览 - 使用ImageView组件
        if (mime_type?.startsWith('image/')) {
            return (
                <ImageView 
                    className='hidden'
                    src={fileUrl}
                    alt={fileName}
                    downloadName={fileName}
                    showDownload={true}
                    preview={{
                        visible: visible,
                        onVisibleChange: (isVisible) => {
                            if (!isVisible) {
                                onClose();
                            }
                        }
                    }}
                />
            );
        }

        // 不支持的文件类型
        return (
            <div className="fixed inset-0 z-[9999] bg-app flex flex-col" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
                <div className="flex items-center justify-between p-4 border-b border-border bg-card shadow-sm">
                    <div className="flex items-center gap-3">
                        <FileIcon extension={fileExtension} className="w-6 h-6" />
                        <h2 className="text-lg font-semibold text-foreground">{fileName}</h2>
                    </div>
                    <Button variant="outline" size="sm" onClick={onClose} className="border-border hover:bg-accent hover:border-primary/20">
                        <X className="w-4 h-4" />
                    </Button>
                </div>
                <div className="flex-1 flex items-center justify-center bg-secondary/30">
                    <div className="text-center bg-card p-8 rounded-lg shadow-lg max-w-md">
                        <FileIcon extension={fileExtension} className="w-16 h-16 mb-4 mx-auto opacity-50" />
                        <h3 className="text-lg font-semibold mb-2 text-foreground">{fileName}</h3>
                        <p className="text-muted-foreground mb-4">不支持预览此文件类型</p>
                        <Button onClick={handleDownload} variant="outline" className="border-border hover:bg-accent">
                            <Download className="w-4 h-4 mr-2" />
                            下载文件
                        </Button>
                    </div>
                </div>
            </div>
        );
    };

    // 使用 Portal 确保模态框渲染到 body 下，避免被父容器限制
    if (typeof document !== 'undefined') {
        return createPortal(renderModalContent(), document.body);
    }

    return null;
});

FilePreviewModal.displayName = 'FilePreviewModal';

export default FilePreviewModal;