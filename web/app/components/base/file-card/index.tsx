import React from 'react';
import { MessageFile } from '@/models/messages';
import FileShowCard from '../file-show-card';
import ImageView from '../image-view';

interface FileCardProps {
  file: MessageFile;
  index: number;
  showTip?: boolean;
  className?: string;
  onPreview?: (index: number) => void;
}

export const FileCard: React.FC<FileCardProps> = ({ file, index, showTip, onPreview, className }) => {
    return (
        <div className='relative'>
            {file.type === 'image' ? (
                <div className='size-16 rounded-lg overflow-hidden cursor-pointer border border-border hover:border-primary transition-colors bg-muted'>
                    <ImageView
                        src={file.url}
                        alt={`Preview ${index}`}
                        className='w-full h-full object-cover hover:scale-105 transition-transform'
                        width={64}
                        height={64}
                        preview={{
                            src: file.url,
                        }}
                    />
                </div>
            ) : (
                <FileShowCard 
                    filename={file.filename} 
                    size={file.size}
                    index={index}
                    showTip={showTip}
                    openPreview={onPreview}
                    className={className}
                />
            )}
        </div>
    );
};