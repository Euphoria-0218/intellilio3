import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Edit3, Trash2, Pin, PinOff } from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { Input } from '@/app/components/ui/input';
import { Conversation } from '@/models/conversations';
import { utcTimestampToLocalString } from '@/utils/time';
import { AppIcon } from '../base/app-icon';

interface ConversationCardProps {
  conversation: Conversation;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
  onClick: (conv: Conversation) => void;
  className?: string;
}

export const ConversationCard = ({ 
  conversation, 
  onRename, 
  onDelete, 
  onPin,
  onClick, 
  className 
}: ConversationCardProps) => {
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(conversation.name);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleRename = () => {
    if (newName.trim() && newName !== conversation.name) {
      onRename(conversation.id, newName);
    }
    setIsRenaming(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleRename();
    } else if (e.key === 'Escape') {
      setIsRenaming(false);
      setNewName(conversation.name);
    }
  };

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  return (
    <div 
      key={'card-' + conversation.id} 
      className={`w-full flex items-center justify-between p-2 hover:bg-accent rounded-lg transition-colors duration-200 ${className}`}
    >
      <div 
        className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer" 
        onClick={() => onClick(conversation)}
      >
        <AppIcon 
          icon={conversation.app_icon}
          name={conversation.app_id}
          size="sm"
          className="flex-shrink-0"
          rounded="full"
        />
        
        <div className="flex flex-col min-w-0 flex-1">
          {isRenaming ? (
            <Input
              ref={inputRef}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onBlur={handleRename}
              onKeyDown={handleKeyDown}
              className="w-full h-7 text-sm"
            />
          ) : (
            <div className="flex items-center min-w-0 gap-2">
              {conversation.pinned && (
                <Pin className="size-3 text-primary flex-shrink-0" />
              )}
              <p className="font-medium text-sm text-foreground truncate m-0 flex-1">
                {conversation.name}
              </p>
            </div>
          )}
          <span className="text-xs text-muted-foreground truncate">
            {utcTimestampToLocalString(conversation.updated_at)}
          </span>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button 
            className="size-6 rounded-sm flex items-center justify-center text-muted-foreground hover:bg-accent flex-shrink-0"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-32">
          <DropdownMenuItem onClick={() => onPin(conversation.id)}>
            {conversation.pinned ? (
              <>
                <PinOff className="size-4" />
                取消置顶
              </>
            ) : (
              <>
                <Pin className="size-4" />
                置顶
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsRenaming(true)}>
            <Edit3 className="size-4" />
            重命名
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => onDelete(conversation.id)}
            variant="destructive"
          >
            <Trash2 className="size-4" />
            删除
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};