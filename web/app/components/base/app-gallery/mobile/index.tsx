'use client'
import React from 'react';
import { App as app } from '@/models/apps';
import '@ant-design/v5-patch-for-react-19';
import { AppIcon } from '@/app/components/base/app-icon';

interface SuggestionappGalleryProps {
  apps: app[];
  onappClick?: (app: app) => void;
}

export const MobileAppGallery: React.FC<SuggestionappGalleryProps> = ({ apps, onappClick }) => {
  return (
    <div className="relative flex flex-col h-full">
      {/* Grid container with proper height management */}
      <div className="flex-1 overflow-y-auto p-2 scrollbar-none ">
        {/* Responsive grid layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {apps.map((app) => (
            <div 
              key={app.id}
              onClick={() => onappClick?.(app)}
              className="group relative rounded-lg bg-card p-3 cursor-pointer transition-all duration-200
                        border border-border hover:border-primary/30
                        shadow-xs hover:shadow-sm h-full flex flex-col"
            >
              <div className="flex items-start gap-3">
                <AppIcon 
                  icon={app.icon} 
                  name={app.name} 
                  size="md"
                  className="group-hover:ring-2 group-hover:ring-primary/20"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-foreground truncate">{app.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                    {app.description}
                  </p>
                  {app.tags && app.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {app.tags.slice(0, 2).map((tag) => (
                        <span 
                          key={tag} 
                          className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};