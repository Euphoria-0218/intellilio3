import { useState, useCallback } from 'react';
import { Attachment } from '@/models/attachment';
import { MessageFile } from '@/models/messages';

export const useFilePreview = () => {
  const [filePreviewVisible, setFilePreviewVisible] = useState(false);
  const [currentPreviewFile, setCurrentPreviewFile] = useState<MessageFile | null>(null);

  const openPreview = useCallback((attachments: Attachment[], index: number) => {
    const attachment = attachments[index];
    if (attachment.uploadProgress?.status === 'failed') return;

    setCurrentPreviewFile({
        type: attachment.type,
        transfer_method: 'local_file',
        id: attachment.uploadProgress?.uploadId || '',
        filename: attachment.name,
        size: attachment.fileSize || attachment.uploadProgress?.total || 0,
        mime_type: attachment.mimeType || 'application/octet-stream',
        url: attachment.url || '',
        belongs_to: 'user'
    });
    setFilePreviewVisible(true);
  }, []);

  const closePreview = useCallback(() => {
    setFilePreviewVisible(false);
    setCurrentPreviewFile(null);
  }, []);

  return {
    filePreviewVisible,
    currentPreviewFile,
    openPreview,
    closePreview
  };
}; 