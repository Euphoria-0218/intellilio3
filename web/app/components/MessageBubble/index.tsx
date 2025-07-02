import { Message, MessageFile } from "@/models/messages";
import UserBubble from "./user-bubble";
import AssistantBubble from "./assistant-bubble";
import { memo } from "react";
import { Loader } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
  loading?: boolean;
  showRegenerate?: boolean;
  agentAvatarUrl?: string;
  onFeedback?: (rating: "like" | "dislike" | null) => void;
  onRegenerate?: () => void;
  MessageLoading? : boolean;
  onPreviewAttachment?: (messageFiles: MessageFile) => void;
}

const MessageBubble = ({
  message,
  loading = true,
  MessageLoading = true,
  showRegenerate = false,
  agentAvatarUrl,
  onFeedback,
  onRegenerate,
  onPreviewAttachment
}: MessageBubbleProps) => {



  return (
    <div className="w-full">
      {/* User Message (always on the right) */}
      {message.query && (
        <div className="flex justify-end w-full mb-4">
          <UserBubble
            query={message.query}
            messageFiles={message.message_files.filter(f => f.belongs_to === "user")}
            onPreviewAttachment={onPreviewAttachment}
          />
        </div>
      )}

      {/* Assistant Message (always on the left) */}
      <div className="flex justify-start w-full mb-4">
        {/* Message Content */}
        <div className="flex-grow max-w-[95%]">
          {!message.answer && loading ? (
            <div className='flex items-start gap-1 w-full max-w-full'>
              {/* Agent avatar */}
              {agentAvatarUrl && (
                <div className="flex-shrink-0 mr-1 mt-1">
                  {agentAvatarUrl.startsWith('http') || agentAvatarUrl.startsWith('data:') ? (
                      <img
                          src={agentAvatarUrl}
                          alt="Assistant Avatar"
                          className={`size-10 rounded-full object-cover `}
                          draggable={false}
                      />
                  ) : (
                      <div className={`size-10 rounded-full bg-gradient-to-br from-blue-50 to-purple-50 
                          ring-2 ring-border flex items-center justify-center text-2xl `}>
                          {agentAvatarUrl || '🤖'}
                      </div>
                  )}
                </div>
              )}

              {/* Main bubble container */}
              <div className='flex flex-col items-start mt-3'>
                <Loader className='size-4 animate-spin text-foreground ' />
              </div>
            </div>
          ) : message.answer && (
            <AssistantBubble
              answer={message.answer}
              messageFiles={message.message_files.filter(f => f.belongs_to === "assistant")}
              retrieverResources={message.retriever_resources}
              feedback={message.feedback}
              onFeedback={onFeedback}
              onRegenerate={showRegenerate && !loading ? onRegenerate : undefined}
              agentAvatarUrl={agentAvatarUrl}
              MessageLoading={MessageLoading}
              onPreviewAttachment={onPreviewAttachment}
              agentThoughts={message.agent_thoughts}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(MessageBubble);