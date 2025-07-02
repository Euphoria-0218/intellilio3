import React from 'react';

interface ToggleActionButtonProps {
  icon: React.ReactNode;
  label: string;
  isToggled: boolean;
  onToggle: (checked: boolean) => void;
}

const ToggleActionButton: React.FC<ToggleActionButtonProps> = ({ 
  icon, 
  label, 
  isToggled, 
  onToggle 
}) => {
  return (
      <button
        onClick={() => onToggle(!isToggled)}
        className={`flex items-center justify-center rounded-md px-2 py-1 transition-all text-xs border ${
          isToggled 
            ? "bg-primary/10 text-primary border border-primary/20" 
            : "bg-muted/30 text-muted-foreground hover:bg-accent hover:text-foreground"
        }`}
      >
        {icon}
        <span className="ml-1 text-xs font-medium hidden sm:inline">{label}</span>
      </button>
  );
};

export default ToggleActionButton;