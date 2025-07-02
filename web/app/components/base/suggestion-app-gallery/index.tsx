import React, { useEffect, useState } from 'react';
import { SimpleApp } from '@/models/apps';
import Link from 'next/link';
import { AppCard } from '@/app/components/base/app-card';

interface SuggestionappGalleryProps {
  apps: SimpleApp[];
  onappClick?: (app: SimpleApp) => void;
  className?: string;
}

export const SuggestionappGallery: React.FC<SuggestionappGalleryProps> = ({ 
  apps, 
  onappClick,
  className 
}) => {
  const [visibleAppsCount, setVisibleAppsCount] = useState(8);

  const updateVisibleAppsCount = () => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 640) return setVisibleAppsCount(4);
      if (window.innerWidth < 768) return setVisibleAppsCount(4);
      if (window.innerWidth < 1024) return setVisibleAppsCount(6);
      setVisibleAppsCount(8);
    }
  };

  useEffect(() => {
    // 初始化时设置一次
    updateVisibleAppsCount();
    
    // 添加窗口大小变化监听
    window.addEventListener('resize', updateVisibleAppsCount);
    
    // 清除监听
    return () => {
      window.removeEventListener('resize', updateVisibleAppsCount);
    };
  }, []);

  // 确保数量是偶数
  const finalVisibleAppsCount = Math.min(visibleAppsCount, 8);
  const visibleApps = apps
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .slice(0, finalVisibleAppsCount);

  return (
    <div className={`relative ${className} overflow-hidden`}>
      {/* 标题 */}
      <span className="text-foreground text-sm md:text-base font-medium">推荐智能体</span>
      
      {/* 网格布局 - 严格限制为两行 */}
      <div 
        className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mt-2"
        style={{
          gridTemplateRows: 'repeat(2, minmax(0, 1fr))' // 明确限制为两行
        }}
      >
        {visibleApps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            onClick={onappClick}
            showRating={true}
            size="md"
            className="lg:h-[160px] transition-all duration-200 hover:shadow-md"
          />
        ))}
      </div>
    
      {/* 更多应用链接 */}
      <Link href={'/home/apps'}>
        <div className="text-center text-xs md:text-sm text-muted-foreground mt-2 md:mt-3 hover:text-primary transition-colors">
          更多应用
        </div>
      </Link>
    </div>
  );
};