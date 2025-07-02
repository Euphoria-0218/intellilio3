'use client'

import React from 'react';
import { Button } from '../ui/button';
import { menuItems } from './constants';

interface SidebarProps {
    activeItem: string;
    setActiveItem: (item: string) => void;
    onPrivacyClick: () => void;
    onTermsClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
    activeItem, 
    setActiveItem, 
    onPrivacyClick, 
    onTermsClick 
}) => {
    return (
        <div className="w-36 sm:w-48 lg:w-56 bg-sidebar border-r border-sidebar-border p-4 sm:p-5 space-y-6 sm:space-y-7 h-full overflow-y-auto scrollbar-none flex-shrink-0">
            {menuItems.map((category) => (
                <div key={category.category}>
                    <h3 className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider mb-3">
                        {category.category}
                    </h3>
                    <div className="space-y-1">
                        {category.items.map((item) => {
                            const Icon = item.icon;

                            // 特殊处理隐私政策和用户协议
                            if (item.key === 'privacy') {
                                return (
                                    <Button
                                        key={item.key}
                                        variant="ghost"
                                        onClick={onPrivacyClick}
                                        className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200"
                                    >
                                        <Icon className="text-base shrink-0" />
                                        <span className="truncate">{item.label}</span>
                                        <svg className="w-4 h-4 ml-auto text-sidebar-foreground/60 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                    </Button>
                                );
                            }

                            if (item.key === 'terms') {
                                return (
                                    <Button
                                        key={item.key}
                                        variant="ghost"
                                        onClick={onTermsClick}
                                        className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200"
                                    >
                                        <Icon className="text-base shrink-0" />
                                        <span className="truncate">{item.label}</span>
                                        <svg className="w-4 h-4 ml-auto text-sidebar-foreground/60 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                    </Button>
                                );
                            }

                            return (
                                <Button
                                    key={item.key}
                                    variant={activeItem === item.key ? "default" : "ghost"}
                                    onClick={() => setActiveItem(item.key)}
                                    className={`w-full justify-start gap-3 px-3 py-2.5 h-auto text-sm transition-all duration-200 ${
                                        activeItem === item.key 
                                            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm hover:bg-sidebar-primary/90" 
                                            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                    }`}
                                >
                                    <Icon className="text-base shrink-0" />
                                    <span className="truncate">{item.label}</span>
                                </Button>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Sidebar; 