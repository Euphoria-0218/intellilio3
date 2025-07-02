import { MessageFile } from "@/models/messages";
import { memo, useState } from "react";
import { FileCard } from "../../base/file-card";
import MobileCopyButton from "../../base/copy-button/mobile";

interface UserBubbleProps {
  query: string;
  messageFiles?: MessageFile[];
  onPreviewAttachment?: (messageFiles: MessageFile) => void;
}

const MobileUserBubble = ({
  query,
  messageFiles = [],
  onPreviewAttachment,
}: UserBubbleProps) => {
  const [showCopyButton, setShowCopyButton] = useState(false);
  
  // Process all attachments, handling both cloud and local files
  const allAttachments = messageFiles.map((file) => {
    // 只有 当本地上传的文件 且 url为空 时生成对应的链接
    const previewUrl = file.file && !file.url ? URL.createObjectURL(file.file) : file.url;
    const fileName = file.filename;

    return {
      id : file.id,
      type: file.type,
      preview: previewUrl,
      filename: fileName,
      url: file.url,
      belongs_to: file.belongs_to,
      file: file.file, // Keep the File object if it exists
      mime_type: file.mime_type,
      size : file.size,
    };
  });

  return (
    <div 
        className="flex justify-end mb-4 group w-full" 
        onTouchStart={() => setShowCopyButton(true)}
        onTouchEnd={() => setTimeout(() => setShowCopyButton(false), 3000)}
    >
      <div className={`mt-0.5 flex-shrink-0 ${showCopyButton ? 'opacity-100' : 'opacity-0'}`}>
          <MobileCopyButton content={query} />
      </div>
        
      <div className="flex items-start gap-2 w-auto max-w-7/9">
        <div className="flex flex-col items-end gap-2 w-full">
          <div className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg w-full">
            <p className="w-full break-words whitespace-pre-wrap overflow-hidden text-sm">
              {query}
            </p>
            {allAttachments.length > 0 && (
              <div className="pt-1 w-full">
                {allAttachments.map((attachment, index) => (
                  <div
                    key={'user_file'+index}
                    className="inline-block align-top mr-1 mb-1"
                    style={{ maxWidth: 220, verticalAlign: 'top' }}
                  >
                    <FileCard
                      file={attachment}
                      index={index}
                      showTip={true}
                      onPreview={(index: number) => { onPreviewAttachment?.(messageFiles[index]) }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(MobileUserBubble);