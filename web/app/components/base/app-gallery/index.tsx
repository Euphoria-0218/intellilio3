'use client'
import React from 'react';
import { SimpleApp } from '@/models/apps';
import { Box } from '@radix-ui/themes';
import { AppCard } from '@/app/components/base/app-card';

interface SuggestionappGalleryProps {
  apps: SimpleApp[];
  onappClick?: (app: SimpleApp) => void;
  className?: string;
}

export const AppGallery: React.FC<SuggestionappGalleryProps> = ({ 
  apps, 
  onappClick, 
  className 
}) => {
  return (
    <Box className={`relative flex-1 ${className}`}>
      <Box pb="6"> 
        <Box 
          p="4"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '18px'
          }}
        >
          {apps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onClick={onappClick}
            />
          ))}
        </Box>
      </Box>
      <Box position="relative" height="64px" width="100%" style={{ textAlign: 'center' }}></Box>
    </Box>
  );
};