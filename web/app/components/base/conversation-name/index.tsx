import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface EditableTitleProps {
  initialTitle: string;
  onTitleChange?: (newTitle: string) => void;
  className?: string;
}

export interface EditableTitleRef {
  setTitle: (newTitle: string) => void;
  getTitle: () => string;
  focus: () => void;
}

const EditableTitle = forwardRef<EditableTitleRef, EditableTitleProps>(
  ({ initialTitle, onTitleChange, className = '' }, ref) => {
    const [title, setTitle] = useState(initialTitle);
    const [isEditing, setIsEditing] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const titleRef = useRef<HTMLDivElement>(null);

    // 同步父组件的初始值变化
    useEffect(() => {
      setTitle(initialTitle);
    }, [initialTitle]);

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
      setTitle: (newTitle: string) => {
        setTitle(newTitle);
      },
      getTitle: () => title,
      focus: () => {
        setIsEditing(true);
      },
    }));

    // 进入编辑模式时自动聚焦
    useEffect(() => {
      if (isEditing && inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    }, [isEditing]);

    const handleDoubleClick = () => {
      setIsEditing(true);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setTitle(e.target.value);
    };

    const handleBlur = () => {
      setIsEditing(false);
      if (onTitleChange) {
        onTitleChange(title);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        handleBlur();
      }
    };

    return (
      <div className={`w-full text-center ${className}`}>
        {/* 高度固定容器 */}
        <div className="h-12 max-h-[3vh] flex items-center justify-center">
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={handleChange}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className="text-sm text-center bg-input text-foreground border border-border rounded px-3 py-0.5 w-full max-w-md focus:outline-none focus:ring-1 focus:ring-ring transition-colors"
            />
          ) : (
            <div 
              ref={titleRef}
              onDoubleClick={handleDoubleClick}
              className="text-sm text-foreground/80 inline-block px-3 py-0.5 rounded cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              {title}
            </div>
          )}
        </div>
      </div>
    );
  }
);

EditableTitle.displayName = 'EditableTitle';

export default EditableTitle;