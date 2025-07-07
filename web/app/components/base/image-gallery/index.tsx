import React, { useState, useCallback } from 'react';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Space } from 'antd';
import ImageView from '../image-view';
import cn from "@/utils/classnames";

interface ImageGalleryProps {
  srcs: string[];
  thumbnailHeight?: number;
  thumbnailWidth?: number;
  maxWidth?: string | number;
  maxHeight?: string | number;
  showThumbnails?: boolean;
  showDownload?: boolean;
  className?: string;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  srcs,
  thumbnailHeight = 150,
  thumbnailWidth = 200,
  maxWidth = '50vw',
  maxHeight = '40vh',
  showThumbnails = true,
  showDownload = true,
  className
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // 导航到上一张图片
  const handlePrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + srcs.length) % srcs.length);
  }, [srcs.length]);

  // 导航到下一张图片
  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % srcs.length);
  }, [srcs.length]);

  // 点击缩略图切换图片
  const handleThumbnailClick = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  // 自定义工具栏渲染，添加导航按钮
  const renderCustomToolbar = useCallback((
    originalNode: React.ReactElement,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _info: {
      transform: { scale: number };
      actions: {
        onFlipY: () => void;
        onFlipX: () => void;
        onRotateLeft: () => void;
        onRotateRight: () => void;
        onZoomOut: () => void;
        onZoomIn: () => void;
        onReset: () => void;
      };
    }
  ) => {
    return (
      <Space 
        size={12} 
        className="bg-gray-700/70 px-3 py-2 rounded [&>.anticon]:text-white [&>.anticon]:text-lg [&>.anticon]:cursor-pointer [&>.anticon]:hover:text-blue-400"
      >
        {/* 多图片导航按钮 */}
        {srcs.length > 1 && (
          <>
            <LeftOutlined 
              onClick={handlePrevious} 
              title="上一张"
            />
            <RightOutlined 
              onClick={handleNext} 
              title="下一张"
            />
          </>
        )}
        
        {/* 原有的工具栏按钮 */}
        {originalNode}
      </Space>
    );
  }, [srcs.length, handlePrevious, handleNext]);

  if (!srcs || srcs.length === 0) {
    return null;
  }

  return (
    <div className={cn("flex flex-col gap-3 w-full", className)}>
      {/* 主图展示 */}
      <div className="flex justify-start items-center mb-3 w-full">
        <div className="w-full max-w-full overflow-hidden flex justify-start">
          <ImageView
            src={srcs[currentIndex]}
            alt={`图片 ${currentIndex + 1}`}
            maxWidth={maxWidth}
            maxHeight={maxHeight}
            showDownload={showDownload}
            downloadName={`image-${currentIndex + 1}`}
            preview={{
              toolbarRender: renderCustomToolbar
            }}
            className="object-contain rounded cursor-pointer transition-all duration-300"
          />
        </div>
      </div>

      {/* 图片计数器 */}
      {srcs.length > 1 && (
        <div className="flex justify-center items-center text-sm text-gray-500 mb-2">
          {currentIndex + 1} / {srcs.length}
        </div>
      )}

      {/* 缩略图导航 */}
      {showThumbnails && srcs.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 w-full">
          {srcs.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className={cn(
                "relative cursor-pointer transition-all duration-200 hover:scale-105 border-2 rounded overflow-hidden",
                index === currentIndex 
                  ? "border-blue-500 shadow-lg" 
                  : "border-transparent hover:border-gray-300"
              )}
              style={{
                maxWidth: `${thumbnailWidth * 0.7}px`,
                maxHeight: `${thumbnailHeight * 0.7}px`,
                width: 'auto',
                height: 'auto',
              }}
              onClick={() => handleThumbnailClick(index)}
            >
              <ImageView
                src={src}
                alt={`缩略图 ${index + 1}`}
                maxWidth="100%"
                maxHeight="100%"
                showDownload={false}
                preview={false}
                className="object-cover rounded"
              />
              
              {/* 当前选中的缩略图标识 */}
              {index === currentIndex && (
                <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 键盘导航提示 */}
      {srcs.length > 1 && (
        <div className="flex justify-center items-center text-xs text-gray-400 mt-2">
          使用 ← → 键或点击缩略图切换图片
        </div>
      )}
    </div>
  );
};

// 单图片组件（保持向后兼容）
interface ImgProps {
  src: string;
  thumbnailHeight?: number;
  thumbnailWidth?: number;
  maxWidth?: string | number;
  maxHeight?: string | number;
  showDownload?: boolean;
  className?: string;
}

const Img: React.FC<ImgProps> = ({
  src,
  thumbnailHeight = 150,
  thumbnailWidth = 200,
  maxWidth = '100%',
  maxHeight = 'auto',
  showDownload = true,
  className
}) => {
  return (
    <ImageGallery
      srcs={[src]}
      thumbnailHeight={thumbnailHeight}
      thumbnailWidth={thumbnailWidth}
      maxWidth={maxWidth}
      maxHeight={maxHeight}
      showThumbnails={false}
      showDownload={showDownload}
      className={className}
    />
  );
};

Img.displayName = 'Img';

export default Img;