'use client'
import React from 'react';
import { SimpleApp } from '@/models/apps';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    CardFooter
} from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { AppIcon } from '@/app/components/base/app-icon';
import { Box } from '@radix-ui/themes';

interface AppCardProps {
    app: SimpleApp;
    onClick?: (app: SimpleApp) => void;
    className?: string;
    actions?: React.ReactNode;
    showRating?: boolean;
    size?: 'xs' | 'sm' | 'md' | 'lg';
}

const AppCard: React.FC<AppCardProps> = ({
    app,
    onClick,
    className,
    actions,
    showRating = false,
    size = 'lg'
}) => {
    const sizeClasses = {
        xs: 'h-[100px]',
        sm: 'h-[140px]',
        md: 'h-[150px]',
        lg: 'h-[160px]'
    };

    const iconSizes = {
        xs: 'xs' as const,
        sm: 'sm' as const,
        md: 'md' as const,
        lg: 'lg' as const
    };

    const renderRating = () => {
        if (!showRating || !app.rating) return null;
        
        return (
            <div className="flex items-center mt-2">
                <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                        <svg 
                            key={i}
                            className={`w-3 h-3 ${i < Math.floor(app.rating!) ? 'fill-current' : 'fill-none stroke-current stroke-1'}`}
                            viewBox="0 0 24 24"
                        >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                    ))}
                </div>
                <span className="text-xs text-muted-foreground ml-1">{app.rating.toFixed(1)}</span>
            </div>
        );
    };

    return (
        <Card
            className={`${sizeClasses[size]} cursor-pointer overflow-hidden flex flex-col hover:shadow-lg transition-all duration-200 relative ${className}`}
            onClick={() => onClick?.(app)}
        >
            <CardHeader className="pb-2 flex-shrink-0">
                <Box 
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: size === 'sm' ? '8px' : '12px'
                  }}
                >
                  <AppIcon 
                    icon={app.icon}
                    name={app.name}
                    size={iconSizes[size]}
                    className="hover:ring-2 hover:ring-primary/30"
                  />
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <CardTitle className={`${size === 'sm' ? 'text-sm' : 'text-base'} line-clamp-1`}>
                      {app.name}
                    </CardTitle>
                    <CardDescription className={`${size === 'sm' ? 'text-xs' : 'text-sm'} line-clamp-1 text-muted-foreground`}>
                      @{app.author}
                    </CardDescription>
                  </Box>
                </Box>
            </CardHeader>
            
            <CardContent className="py-1 flex-1 overflow-hidden flex flex-col justify-between">
                <p className="text-xs text-muted-foreground line-clamp-2">
                    {app.description}
                </p>
                {renderRating()}
            </CardContent>
            
            <CardFooter className="py-1 mt-auto flex-shrink-0 flex justify-between items-center">
                <Box 
                    width="100%" 
                    style={{ 
                        display: 'flex', 
                        gap: '4px', 
                        flexWrap: 'wrap', 
                        overflow: 'hidden',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}
                >
                    <div style={{ flex: 1 }}>
                        {app.tags && app.tags.length > 0 ? (
                            <Box 
                                style={{ 
                                    display: 'flex', 
                                    gap: '4px', 
                                    flexWrap: 'wrap', 
                                    overflow: 'hidden' 
                                }}
                            >
                                {app.tags.slice(0, 2).map((tag) => (
                                    <Badge 
                                        key={tag} 
                                        variant="secondary"
                                        className={`text-[10px] truncate ${size === 'sm' ? 'max-w-[60px]' : 'max-w-[80px]'}`}
                                    >
                                        {tag}
                                    </Badge>
                                ))}
                                {app.tags.length > 2 && (
                                    <Badge 
                                        variant="secondary"
                                        className="text-[10px]"
                                    >
                                        +{app.tags.length - 2}
                                    </Badge>
                                )}
                            </Box>
                        ) : (
                            <Box height="20px"></Box>
                        )}
                    </div>
                    {actions && (
                        <div className="flex-shrink-0">
                            {actions}
                        </div>
                    )}
                </Box>
            </CardFooter>
        </Card>
    );
};

export { AppCard };