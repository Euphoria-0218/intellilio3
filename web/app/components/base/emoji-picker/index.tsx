"use client";

import { EmojiPicker } from "frimousse";

interface EmojiSelectEvent {
    emoji: string;
    name: string;
    category: string;
}

// 分类标签中文映射
const categoryLabels: Record<string, string> = {
    "Category": "分类",
    "Smileys & emotion": "表情与情感",
    "People & body": "人物与身体",
    "Animals & nature": "动物与自然",
    "Food & drink": "食物与饮品",
    "Travel & places": "旅行与地点",
    "Activities": "活动",
    "Objects": "物品",
    "Symbols": "符号",
    "Flags": "旗帜"
};

interface EmojiPickerProps {
  onEmojiSelect?: (emoji: EmojiSelectEvent) => void;
  className?: string;
  autoClose?: boolean;
  onClose?: () => void;
}

export function EmojiPickerComponent({ onEmojiSelect, className = "", autoClose = false, onClose }: EmojiPickerProps) {
    const handleEmojiSelect = (emoji: any) => {
        if (onEmojiSelect) {
            onEmojiSelect({
                emoji: emoji.emoji,
                name: emoji.label || emoji.name || "",
                category: emoji.category || "emoji"
            });
        }
        // 如果设置了自动关闭，则调用关闭函数
        if (autoClose && onClose) {
            onClose();
        }
    };

    return (
        <EmojiPicker.Root 
            className={`isolate flex h-[400px] w-fit flex-col bg-card border border-border rounded-lg ${className}`}
            onEmojiSelect={handleEmojiSelect}
        >
            <EmojiPicker.Search
                className="z-10 mx-3 mt-3 mb-2 appearance-none rounded-md bg-secondary/50 px-3 py-1.5 text-sm placeholder:text-muted-foreground text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                placeholder="搜索表情符号..."
            />
            <EmojiPicker.Viewport className="scrollbar-none relative flex-1 outline-hidden overflow-hidden">
                <EmojiPicker.Loading className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        加载中...
                    </div>
                </EmojiPicker.Loading>
                <EmojiPicker.Empty className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                    <div className="text-center">
                        <div className="text-2xl mb-2">😔</div>
                        <div>未找到表情符号</div>
                    </div>
                </EmojiPicker.Empty>
                <EmojiPicker.List
                    className="pb-2 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent"
                    components={{
                        CategoryHeader: ({ category, ...props }) => (
                            <div
                                className="sticky top-0 bg-card/95 backdrop-blur-sm px-3 pt-3 pb-2 font-medium text-muted-foreground text-xs uppercase tracking-wide border-b border-border/50"
                                {...props}
                            >
                                {categoryLabels[category.label] || category.label}
                            </div>
                        ),
                        Row: ({ children, ...props }) => (
                            <div className="scroll-my-1.5 px-2 py-1" {...props}>
                                {children}
                            </div>
                        ),
                        Emoji: ({ emoji, ...props }) => (
                            <button
                                className="flex size-9 items-center justify-center rounded-lg text-lg hover:bg-accent hover:text-accent-foreground transition-colors duration-150 data-[active]:bg-primary data-[active]:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
                                title={emoji.label}
                                {...props}
                            >
                                {emoji.emoji}
                            </button>
                        ),
                    }}
                />
            </EmojiPicker.Viewport>
        </EmojiPicker.Root>
    );
}

export type { EmojiSelectEvent };
