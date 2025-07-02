'use client'
import React from 'react';

const ChatSkeleton: React.FC = () => {
    return (
        <div className="relative h-full w-full flex flex-col-reverse items-center bg-background text-foreground">
            <div className="w-full relative h-full scrollbar-thumb-rounded overflow-y-auto overflow-x-hidden scrollbar-thin">
                
                {/* 消息内容骨架 */}
                <div className="w-full mx-auto px-4 flex flex-col items-center min-h-full">
                    <div className="w-[54vw] flex-1 flex flex-col justify-between py-4">
                        
                        {/* 上半部分内容 */}
                        <div className="space-y-8">
                            {/* 欢迎消息骨架 */}
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse flex-shrink-0"></div>
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                                </div>
                            </div>
                            
                            {/* 多轮对话骨架 */}
                            <div className="space-y-6">
                                {/* 第一轮对话 */}
                                <div className="flex justify-end">
                                    <div className="w-[60%]">
                                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg py-4 px-3 flex items-center">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full p-1"></div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse flex-shrink-0"></div>
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full"></div>
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-4/5"></div>
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-2/3"></div>
                                    </div>
                                </div>
                                
                                {/* 第二轮对话 */}
                                <div className="flex justify-end">
                                    <div className="w-[60%]">
                                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg py-4 px-3 flex items-center">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full p-1"></div>
                                        </div>  
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse flex-shrink-0"></div>
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full"></div>
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                                    </div>
                                </div>
                                
                                {/* 第三轮对话 */}
                                <div className="flex justify-end">
                                    <div className="w-[60%]">
                                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg py-4 px-3 flex items-center">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full p-1"></div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse flex-shrink-0"></div>
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-full"></div>
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-5/6"></div>
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* 底部空白区域 */}
                        <div className="pb-32"></div>
                    </div>
                </div>
            </div>
            
            {/* 底部输入栏骨架 */}
            <div className="absolute bottom-0 w-[95%]">
                <div className="mx-auto w-[55vw] pt-6 pb-4 bg-gradient-to-t from-background via-background/95 to-transparent">
                    <div className="w-full">
                        <div className="flex items-center gap-2 py-4 px-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                            <div className="flex-1">
                                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/3"></div>
                            </div>
                            <div className="w-8 h-8 bg-primary/20 rounded animate-pulse"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatSkeleton; 