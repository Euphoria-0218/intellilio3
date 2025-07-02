import React from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/app/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ToggleActionButtonProps {
  icon: React.ReactNode;
  label: string;
  tooltip: string;
  isToggled: boolean;
  onToggle: (checked: boolean) => void;
}

const ToggleActionButton: React.FC<ToggleActionButtonProps> = ({ 
  icon, 
  label, 
  tooltip, 
  isToggled, 
  onToggle 
}) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={() => onToggle(!isToggled)}
          className={cn(
            "flex items-center justify-center rounded-md px-2 py-1 transition-all text-sm border",
            isToggled 
              ? "bg-primary/10 text-primary border-primary/20" 
              : "bg-muted/30 text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          {icon}
          <span className="ml-1 text-sm font-medium">{label}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  );
};

export default ToggleActionButton;