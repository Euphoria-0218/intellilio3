'use client'
import React from 'react';

interface AppIconProps {
    icon?: string;
    name: string;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    rounded?: 'normal' | 'full';
    className?: string;
    imgClassName?: string;
}

const AppIcon: React.FC<AppIconProps> = ({ 
    icon, 
    name, 
    size = 'md',
    rounded = 'normal',
    className = '',
    imgClassName = ''
}) => {
    const sizeClasses = {
        xs: 'w-6 h-6 text-sm',
        sm: 'w-8 h-8 text-base',
        md: 'w-10 h-10 text-lg', 
        lg: 'w-12 h-12 text-xl'
    };

    const roundedClasses = {
        normal: 'rounded-lg',
        full: 'rounded-full'
    };

    const baseClasses = `${sizeClasses[size]} ${roundedClasses[rounded]} bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-blue-950/50 dark:via-purple-950/50 dark:to-pink-950/50 border border-border flex-shrink-0 flex items-center justify-center ${className}`;

    return (
        <div className={baseClasses}>
            {icon && (icon.startsWith('http') || icon.startsWith('data:')) ? (
                <img 
                    src={icon} 
                    alt={name}
                    className={`${sizeClasses[size]} ${roundedClasses[rounded]} object-cover ${imgClassName}`}
                    draggable={false}
                />
            ) : (
                <span className={`${sizeClasses[size].split(' ')[2]} flex items-center justify-center ${imgClassName}`}>
                    {icon || '🤖'}
                </span>
            )}
        </div>
    );
};

export { AppIcon }; 