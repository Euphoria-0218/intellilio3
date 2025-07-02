import React from 'react';
import { X, AlertCircle, Loader2 } from 'lucide-react';
import { Attachment } from '@/models/attachment';
import FileShowCard from '../file-show-card';
import { cn } from '@/lib/utils';

interface AttachmentCardProps {
    attachment: Attachment;
    index: number;
    showRemoveButton?: boolean;
    openPreview?: (index: number) => void;
    showTip?: boolean;
    removeAttachment: (index: number) => void;
}

export const AttachmentCard: React.FC<AttachmentCardProps> = ({
    attachment,
    index,
    showRemoveButton,
    openPreview,
    removeAttachment,
    showTip = true
}) => {
    const renderUploadStatus = () => {
        const { uploadProgress } = attachment;
        
        if (uploadProgress?.status === 'uploading') {
            const progress = uploadProgress.total > 0 ? 
                Math.round((uploadProgress.loaded / uploadProgress.total) * 100) : 0;
            
            return (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-md">
                    <div className="flex flex-col items-center gap-1">
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                        <span className="text-xs text-white">{progress}%</span>
                    </div>
                </div>
            );
        }

        if (uploadProgress?.status === 'failed') {
            return (
                <div className="absolute inset-0 bg-red-500/80 flex items-center justify-center rounded-md">
                    <div className="flex flex-col items-center gap-1">
                        <AlertCircle className="w-4 h-4 text-white" />
                        <span className="text-xs text-white">失败</span>
                    </div>
                </div>
            );
        }

        return null;
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        removeAttachment(index);
    };


    return (
        <div key={index} className="relative group">
            {attachment.type === 'image' ? (
                <div
                    className={cn(
                        "size-14 rounded-md overflow-hidden cursor-pointer border-2 relative"
                    )}
                    onClick={() => openPreview?.(index)}
                >
                    <img
                        src={attachment.url}
                        alt={`Preview ${index}`}
                        className="w-full h-full object-cover"
                        draggable="false"
                    />
                    {renderUploadStatus()}
                </div>
            ) : (
                <div className="relative">
                    <FileShowCard 
                        filename={attachment.name} 
                        size={attachment.fileSize || attachment.uploadProgress?.total || 0}
                        index={index}
                        showTip={showTip && (attachment.uploadProgress?.status === 'failed' ? false : true)}
                        openPreview={openPreview}
                        className={cn(
                            "border-1"
                        )}
                    />
                    {renderUploadStatus()}
                </div>
            )}

            <button
                className={cn(
                    "absolute -top-1 -right-1 size-4 bg-red-500 hover:bg-red-600 rounded-full transition-all duration-200 flex justify-center items-center text-white",
                    showRemoveButton ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                )}
                onClick={handleRemove}
            >
                <X className="w-2.5 h-2.5" />
            </button>
        </div>
    );
};