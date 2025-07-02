import React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from '@/app/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ChatInputButtonProps {
    onClick: () => void;
    icon: React.ReactNode;
    className?: string;
    label?: string;
    disabled?: boolean;
}

const ChatInputButton: React.FC<ChatInputButtonProps> = ({
    onClick,
    icon,
    className,
    label,
    disabled = false,
}) => {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <button
                    onClick={onClick}
                    disabled={disabled}
                    className={cn(
                        "size-8 text-gray-700 rounded-lg hover:bg-gray-200 hover:text-black p-1 flex items-center justify-center transition-colors",
                        disabled && 'opacity-50 cursor-not-allowed',
                        className
                    )}
                >
                    {icon}
                </button>
            </TooltipTrigger>
            <TooltipContent>
                <p>{label}</p>
            </TooltipContent>
        </Tooltip>
    );
};

export default ChatInputButton;