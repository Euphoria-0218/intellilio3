import { Message, MessageFile } from "@/models/messages";
import { Loader } from "lucide-react";
import { memo } from "react";
import MobileAssistantBubble from "./assistant-bubble";
import MobileUserBubble from "./user-bubble";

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

const MobileMessageBubble = ({
  message,
  loading = false,
  MessageLoading = false,
  showRegenerate = false,
  agentAvatarUrl,
  onFeedback,
  onRegenerate,
  onPreviewAttachment
}: MessageBubbleProps) => {

  return (
    <div className="w-full px-2">
      {/* User Message (always on the right) */}
      {message.query && (
        <div className="flex justify-end w-full mb-4">
          <MobileUserBubble
            query={message.query}
            messageFiles={message.message_files.filter(f => f.belongs_to === "user")}
            onPreviewAttachment={onPreviewAttachment}
          />
        </div>
      )}

      {/* Assistant Message (always on the left) */}
      <div className="flex justify-start w-full mb-4">
        {/* Message Content */}
        <div className="flex-grow w-full">
          {loading && !message.answer ? (
            <div className='flex items-start gap-1 w-full max-w-full'>
              {/* Agent avatar */}
              {agentAvatarUrl && (
                <div className="flex-shrink-0 mr-1 mt-1">
                  <img
                    src={agentAvatarUrl}
                    alt="Assistant Avatar"
                    className="size-8 rounded-full object-cover"
                    draggable={false}
                  />
                </div>
              )}

              {/* Main bubble container */}
              <div className='flex flex-col items-start mt-3'>
                <Loader className="size-4 animate-spin text-foreground" />
              </div>
            </div>
          ) : (
            message.answer && (
              <div className="w-full">
                <MobileAssistantBubble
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
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(MobileMessageBubble);