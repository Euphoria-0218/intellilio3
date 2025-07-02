'use client'
import { useRef, useEffect, useState, useCallback } from 'react';

// 滚动模式枚举
enum ScrollMode {
    AUTO = 'auto',      // 自动滚动模式
    MANUAL = 'manual'   // 手动控制模式
}

// 滚动配置
const SCROLL_CONFIG = {
    BOTTOM_THRESHOLD: 50,        // 判断是否在底部的阈值（像素）
    DEBOUNCE_DELAY: 100,         // 防抖延迟（毫秒）
    AUTO_SCROLL_DELAY: 200,      // 自动滚动延迟（毫秒）
    SMOOTH_BEHAVIOR: true        // 是否使用平滑滚动
};

export const useScrollControl = () => {
    const outerDivRef = useRef<HTMLDivElement>(null);
    const scrollTimeoutRef = useRef<NodeJS.Timeout>(null);
    const debounceTimeoutRef = useRef<NodeJS.Timeout>(null);
    const lastScrollTopRef = useRef<number>(0);
    const isUserScrollingRef = useRef<boolean>(false);
    
    // 滚动模式状态
    const [scrollMode, setScrollMode] = useState<ScrollMode>(ScrollMode.AUTO);
    const [isAtBottom, setIsAtBottom] = useState<boolean>(true);

    // 检查是否在底部
    const checkIfAtBottom = useCallback((element: HTMLDivElement): boolean => {
        const { scrollTop, scrollHeight, clientHeight } = element;
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
        return distanceFromBottom <= SCROLL_CONFIG.BOTTOM_THRESHOLD;
    }, []);

    // 滚动到底部
    const scrollToBottom = useCallback((force: boolean = false) => {
        const outerDiv = outerDivRef.current;
        if (!outerDiv) return;

        // 如果是手动模式且不是强制滚动，则不执行
        if (scrollMode === ScrollMode.MANUAL && !force) return;

        // 清除之前的滚动操作
        if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
        }
        
        // 延迟执行滚动，确保DOM更新完成
        scrollTimeoutRef.current = setTimeout(() => {
            if (outerDiv) {
                outerDiv.scrollTo({
                    top: outerDiv.scrollHeight,
                    behavior: SCROLL_CONFIG.SMOOTH_BEHAVIOR ? 'smooth' : 'auto'
                });
                setIsAtBottom(true);
            }
        }, SCROLL_CONFIG.AUTO_SCROLL_DELAY);
    }, [scrollMode]);

    // 智能自动滚动（仅在自动模式下或用户在底部时执行）
    const autoScrollToBottom = useCallback(() => {
        const outerDiv = outerDivRef.current;
        if (!outerDiv) return;

        const isNearBottom = checkIfAtBottom(outerDiv);
        
        // 更新底部状态
        setIsAtBottom(isNearBottom);

        // 如果在自动模式，或者用户在底部附近，则执行滚动
        if (scrollMode === ScrollMode.AUTO || isNearBottom) {
            scrollToBottom();
        }
    }, [scrollMode, checkIfAtBottom, scrollToBottom]);

    // 处理用户滚动事件（带防抖）
    const handleUserScroll = useCallback(() => {
        const outerDiv = outerDivRef.current;
        if (!outerDiv) return;

        const currentScrollTop = outerDiv.scrollTop;
        const isAtBottomNow = checkIfAtBottom(outerDiv);
        
        // 检测用户是否主动滚动（不是程序触发的滚动）
        if (Math.abs(currentScrollTop - lastScrollTopRef.current) > 5) {
            isUserScrollingRef.current = true;
            
            // 清除防抖定时器
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }

            // 防抖处理
            debounceTimeoutRef.current = setTimeout(() => {
                setIsAtBottom(isAtBottomNow);
                
                // 模式切换逻辑
                if (isAtBottomNow && scrollMode === ScrollMode.MANUAL) {
                    // 用户滚动到底部，恢复自动模式
                    setScrollMode(ScrollMode.AUTO);
                } else if (!isAtBottomNow && scrollMode === ScrollMode.AUTO) {
                    // 用户向上滚动，切换到手动模式
                    setScrollMode(ScrollMode.MANUAL);
                }
                
                isUserScrollingRef.current = false;
            }, SCROLL_CONFIG.DEBOUNCE_DELAY);
        }
        
        lastScrollTopRef.current = currentScrollTop;
    }, [scrollMode, checkIfAtBottom]);

    // 强制重置为自动模式（新会话时调用）
    const resetToAutoMode = useCallback(() => {
        setScrollMode(ScrollMode.AUTO);
        setIsAtBottom(true);
        
        // 强制滚动到底部
        setTimeout(() => {
            scrollToBottom(true);
        }, 100);
    }, [scrollToBottom]);

    // 手动切换到指定模式
    const switchScrollMode = useCallback((mode: ScrollMode) => {
        if (mode !== scrollMode) {
            setScrollMode(mode);
        }
    }, [scrollMode]);

    // 获取当前滚动状态信息
    const getScrollStatus = useCallback(() => {
        const outerDiv = outerDivRef.current;
        if (!outerDiv) return null;

        const { scrollTop, scrollHeight, clientHeight } = outerDiv;
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
        
        return {
            scrollMode,
            isAtBottom,
            scrollTop,
            scrollHeight,
            clientHeight,
            distanceFromBottom,
            scrollPercentage: Math.round((scrollTop / (scrollHeight - clientHeight)) * 100)
        };
    }, [scrollMode, isAtBottom]);

    // 初始化滚动监听器
    useEffect(() => {
        const outerDiv = outerDivRef.current;
        if (!outerDiv) return;

        // 添加滚动事件监听器
        outerDiv.addEventListener('scroll', handleUserScroll, { passive: true });
        
        return () => {
            // 清理事件监听器
            outerDiv.removeEventListener('scroll', handleUserScroll);
        };
    }, [handleUserScroll]);

    // 初始化滚动到底部（只在组件挂载时执行一次）
    useEffect(() => {
        const timer = setTimeout(() => {
            scrollToBottom(true);
        }, 100);
        
        return () => {
            clearTimeout(timer);
            // 清理定时器
            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // 空依赖数组，只在挂载时执行一次

    return {
        // DOM引用
        outerDivRef,
        
        // 滚动控制方法
        scrollToBottom,
        autoScrollToBottom,
        resetToAutoMode,
        switchScrollMode,
        
        // 状态信息
        scrollMode,
        isAtBottom,
        getScrollStatus,
        
        // 常量
        ScrollMode
    };
}; 