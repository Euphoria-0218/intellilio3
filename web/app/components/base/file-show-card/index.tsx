import React, { useCallback } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/app/components/ui/tooltip';
import { AlertTriangle } from 'lucide-react';
import FileIcon from '../file-icons';

interface FileShowCardProps {
    filename: string;
    className?: string;
    size?: number;
    index: number;
    showTip?: boolean;
    uploadFailed?: boolean;
    openPreview?: (index: number) => void;
    renderUploadStatus?: () => React.ReactNode;
}

// 显示文件卡片
const FileShowCard: React.FC<FileShowCardProps> = ({
    filename,
    className,
    size = null,
    index,
    showTip = true,
    uploadFailed = false,
    openPreview,
    renderUploadStatus,
}) => {
    const fileExtension = filename.split('.').pop() || '';

    const formatFileSize = useCallback((bytes?: number): string => {
        if (!bytes || bytes === 0) return '';
        const k = 1024;
        const sizes = ['Byte', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
    }, []);

    const cardContent = (
        <div
            className={`h-16 flex items-center justify-center px-1 py-1 cursor-pointer relative 
                rounded-md border shadow-sm transition-all
                ${uploadFailed 
                    ? 'border-red-300 bg-red-50 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/50 dark:hover:bg-red-900/50' 
                    : 'border-border bg-card hover:bg-muted/50 hover:shadow-md dark:shadow-none'
                } ${className}`}
            onClick={() => !uploadFailed && openPreview?.(index)}
        >
            <div className="flex items-center w-full max-w-[120px] lg:max-w-[200px] sm:max-w-[120px] gap-1.5">
                <div className="relative shrink-0">
                    <FileIcon 
                        extension={fileExtension} 
                        className={`size-6 ${uploadFailed ? 'opacity-50' : ''}`} 
                    />
                    {uploadFailed && (
                        <AlertTriangle className="absolute -top-0.5 -right-0.5 size-3 text-red-600 bg-background rounded-full dark:text-red-400" />
                    )}
                </div>
                
                <div className="flex flex-col overflow-hidden min-w-0 flex-1">
                    <span className={`text-sm line-clamp-1 break-words leading-tight
                        ${uploadFailed ? 'text-red-600 dark:text-red-400' : 'text-foreground'}
                    `}>
                        {filename}
                    </span>
                    <div className="flex items-center gap-1 mt-0.5">
                        {size && (
                            <span className={`inline-flex items-center justify-center rounded-md px-1.5 py-0.5 text-xs h-5 font-medium
                                ${uploadFailed 
                                    ? 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300' 
                                    : 'bg-secondary text-secondary-foreground'
                                }`}
                            >
                                {formatFileSize(size)}
                            </span>
                        )}
                        {uploadFailed && (
                            <span className="inline-flex items-center justify-center rounded-md px-1.5 py-0.5 text-xs h-5 font-medium bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300">
                                上传失败
                            </span>
                        )}
                    </div>
                </div>
            </div>
            
            {renderUploadStatus && !uploadFailed && (
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
                    {renderUploadStatus()}
                </div>
            )}
        </div>
    );

    if (showTip) {
        return (
            <Tooltip>
                <TooltipTrigger asChild>
                    {cardContent}
                </TooltipTrigger>
                <TooltipContent>
                    <p>{uploadFailed ? `${filename} - 上传失败` : filename}</p>
                </TooltipContent>
            </Tooltip>
        );
    }

    return cardContent;
};

export default FileShowCard;