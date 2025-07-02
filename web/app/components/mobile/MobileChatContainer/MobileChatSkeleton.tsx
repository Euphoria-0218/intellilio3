'use client'
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

interface MobileChatSkeletonProps {
    showBackButton?: boolean;
    onBackClick?: () => void;
    headerContent?: React.ReactNode;
}

const MobileChatSkeleton: React.FC<MobileChatSkeletonProps> = ({
    showBackButton = false,
    onBackClick,
    headerContent
}) => {
    return (
        <div className="flex flex-col h-screen bg-background">
            {/* Header */}
            <div className="sticky top-0 z-10">
                {headerContent || (
                    <div className="flex items-center p-4">
                        {showBackButton && (
                            <Button 
                                variant="iconOnly" 
                                size="sm"
                                onClick={onBackClick}
                                className="mr-3 p-2 size-6"
                            >
                                <ArrowLeft className="size-4" />
                            </Button>
                        )}
                        {/* Simplified header skeleton */}
                        <div className="flex items-center flex-1">
                            <div className="h-4 bg-muted rounded animate-pulse w-1/3"></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Simplified messages skeleton */}
            <div className="flex-1 overflow-hidden p-4 space-y-4">
                {/* Assistant message skeleton */}
                <div className="flex justify-start">
                    <div className="flex items-start gap-2 max-w-[80%]">
                        <div className="w-8 h-8 rounded-full bg-muted animate-pulse"></div>
                        <div className="bg-accent rounded-lg p-3">
                            <div className="space-y-2">
                                <div className="h-4 bg-muted rounded animate-pulse w-32"></div>
                                <div className="h-4 bg-muted rounded animate-pulse w-24"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* User message skeleton */}
                <div className="flex justify-end">
                    <div className="bg-primary/10 rounded-lg p-3 max-w-[80%]">
                        <div className="h-4 bg-primary/20 rounded animate-pulse w-20"></div>
                    </div>
                </div>
            </div>

            {/* Simplified input skeleton */}
            <div className="border-t border-border p-4">
                <div className="bg-card rounded-lg p-3 flex items-center justify-between">
                    <div className="h-4 bg-muted rounded animate-pulse flex-1 mr-3"></div>
                    <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse"></div>
                </div>
            </div>
        </div>
    );
};

export default MobileChatSkeleton; 