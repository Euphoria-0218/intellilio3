import { MessageFile } from "@/models/messages";
import { memo, useState } from "react";
import CopyButton from "../base/copy-button";
import { FileCard } from "../base/file-card";

interface UserBubbleProps {
  query: string;
  messageFiles?: MessageFile[];
  onPreviewAttachment?: (messageFiles: MessageFile) => void;
}

const UserBubble = ({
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
      className="flex justify-end mb-4 group w-full max-w-[65%]"
      onMouseEnter={() => setShowCopyButton(true)}
      onMouseLeave={() => setShowCopyButton(false)}
    >
      <div className={`mt-0.5 w-8 flex-shrink-0 transition-opacity ${showCopyButton ? 'opacity-100' : 'opacity-0'}`}>
          <CopyButton content={query} />
      </div>
        
      <div className="flex items-start gap-2 w-auto">
        {/* Main bubble container */}
        <div className="flex flex-col items-end gap-2 w-full">
          {/* Text and attachments bubble */}
          <div className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg w-full">
            {/* Message text with proper wrapping */}
            <p className="w-full break-words whitespace-pre-wrap overflow-hidden">
              {query}
            </p>
            
            {allAttachments.length > 0 && (
              <div className="pt-1" style={{ maxWidth: 550 }}>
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
                      onPreview={(index: number) => { onPreviewAttachment?.(messageFiles[index]) } }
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

export default memo(UserBubble);