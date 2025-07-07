// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

import cn from "@/utils/classnames";

// 创建 Tooltip 上下文
const TooltipContext = React.createContext<{
  openTooltipWithDelay: () => void;
  clearOpenTimeout: () => void;
} | null>(null);

function TooltipProvider({
  delayDuration = 0,
  skipDelayDuration = 300,
  disableHoverableContent = true, // 禁用默认的 hover 行为
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
      disableHoverableContent={disableHoverableContent}
      {...props}
    />
  );
}

function Tooltip({
  delayDuration = 500, // 默认延迟100毫秒
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root> & { delayDuration?: number }) {
  const [open, setOpen] = React.useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const openTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // 防抖关闭函数
  const closeTooltipWithDelay = React.useCallback((delay: number = 100) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setOpen(false);
    }, delay);
  }, []);

  // 延迟打开函数
  const openTooltipWithDelay = React.useCallback(() => {
    if (openTimeoutRef.current) {
      clearTimeout(openTimeoutRef.current);
    }
    openTimeoutRef.current = setTimeout(() => {
      setOpen(true);
    }, delayDuration);
  }, [delayDuration]);

  // 清除打开延迟
  const clearOpenTimeout = React.useCallback(() => {
    if (openTimeoutRef.current) {
      clearTimeout(openTimeoutRef.current);
      openTimeoutRef.current = null;
    }
  }, []);

  // 监听窗口失去焦点和鼠标离开窗口事件
  React.useEffect(() => {
    const handleWindowBlur = () => {
      closeTooltipWithDelay(0);
    };

    const handleMouseLeave = (e: MouseEvent) => {
      // 检查鼠标是否真的离开了窗口
      if (e.clientY <= 0 || e.clientX <= 0 || 
          e.clientX >= window.innerWidth || e.clientY >= window.innerHeight) {
        closeTooltipWithDelay(50);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        closeTooltipWithDelay(0);
      }
    };

    // 监听页面滚动，可能会导致tooltip位置错误
    const handleScroll = () => {
      closeTooltipWithDelay(200);
    };

    if (open) {
      window.addEventListener('blur', handleWindowBlur);
      document.addEventListener('mouseleave', handleMouseLeave);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('scroll', handleScroll);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [open, closeTooltipWithDelay]);

  // 组件卸载时清理
  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (openTimeoutRef.current) {
        clearTimeout(openTimeoutRef.current);
      }
    };
  }, []);

  return (
    <TooltipProvider>
      <TooltipContext.Provider value={{ openTooltipWithDelay, clearOpenTimeout }}>
        <TooltipPrimitive.Root 
          data-slot="tooltip" 
          open={open} 
          onOpenChange={(newOpen) => {
            // 只允许通过我们的延迟逻辑来控制打开状态
            if (!newOpen) {
              setOpen(false);
            }
          }}
          delayDuration={0}
          {...props} 
        />
      </TooltipContext.Provider>
    </TooltipProvider>
  );
}

function TooltipTrigger({
  onMouseEnter,
  onMouseLeave,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  const tooltipContext = React.useContext(TooltipContext);
  
  const handleMouseEnter = React.useCallback((e: React.MouseEvent<Element>) => {
    // 阻止事件冒泡，防止 Radix UI 的默认行为
    e.stopPropagation();
    
    // 调用原始的 onMouseEnter
    onMouseEnter?.(e as any);
    
    // 调用延迟打开函数
    tooltipContext?.openTooltipWithDelay();
  }, [onMouseEnter, tooltipContext]);

  const handleMouseLeave = React.useCallback((e: React.MouseEvent<Element>) => {
    // 阻止事件冒泡，防止 Radix UI 的默认行为
    e.stopPropagation();
    
    // 调用原始的 onMouseLeave
    onMouseLeave?.(e as any);
    
    // 清除打开延迟
    tooltipContext?.clearOpenTimeout();
  }, [onMouseLeave, tooltipContext]);

  return (
    <TooltipPrimitive.Trigger 
      data-slot="tooltip-trigger" 
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props} 
    />
  );
}

function TooltipContent({
  className,
  sideOffset = 2,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "bg-foreground text-background animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-w-sm origin-(--radix-tooltip-content-transform-origin) rounded-md px-3 py-2 text-xs break-words whitespace-normal leading-relaxed",
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="bg-foreground fill-foreground z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px]" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
