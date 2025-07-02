import React from 'react';
import ImageView from '../image-view';

interface MultiImageGridProps {
  srcs: string[];
  maxWidth?: string | number;
  maxHeight?: string | number;
}

export const MultiImageGrid: React.FC<MultiImageGridProps> = ({
  srcs,
  maxWidth = 'auto',
  maxHeight = 'auto',
}) => {

  // 如果只有一张图片，使用单图片显示
  if (srcs.length === 1) {
    return (
      <div className="w-full max-w-full overflow-hidden my-1">
        <ImageView
          src={srcs[0]}
          className="object-contain rounded cursor-pointer"
          width={maxWidth}
          height={maxHeight}
        />
      </div>
    );
  }

  // 获取网格布局类名
  const getGridClassName = (count: number) => {
    if (count === 2) {
      return 'grid grid-cols-2 gap-1';
    } else if (count === 3) {
      return 'grid grid-cols-3 gap-1';
    } else if (count === 4) {
      return 'grid grid-cols-2 gap-1';
    } else if (count === 5) {
      return 'grid grid-cols-3 gap-1';
    } else if (count === 6) {
      return 'grid grid-cols-3 gap-1';
    } else if (count === 7 || count === 8) {
      return 'grid grid-cols-4 gap-1';
    } else if (count === 9) {
      return 'grid grid-cols-3 gap-1';
    } else {
      // 对于更多图片，使用4列布局
      return 'grid grid-cols-4 gap-1';
    }
  };

  // 获取每个图片的尺寸
  const getImageSize = (count: number) => {
    if (count === 2) {
      return { width: 'auto', height: '250px' };
    } else if (count === 3) {
      return { width: 'auto', height: '200px' };
    } else if (count === 4) {
      return { width: 'auto', height: '220px' };
    } else if (count === 5 || count === 6) {
      return { width: 'auto', height: '180px' };
    } else if (count === 7 || count === 8) {
      return { width: 'auto', height: '150px' };
    } else if (count === 9) {
      return { width: 'auto', height: '150px' };
    } else {
      return { width: 'auto', height: '130px' };
    }
  };

  const imageSize = getImageSize(srcs.length);
  const gridClassName = getGridClassName(srcs.length);

  return (
    <div className="w-fit">
      <div className={gridClassName}>
        {srcs.map((src, index) => (
          <div key={index} className="relative overflow-hidden m-0 p-0 rounded">
            <ImageView
              src={src}
              width={imageSize.width}
              height={imageSize.height}
              className="object-cover m-0 p-0 block"
              alt={`图片 ${index + 1}`}
              downloadName={`image-${index + 1}-${Date.now()}.jpg`}
              showExternalDownload={false}
            />
          </div>
        ))}
      </div>
      
      {/* 如果图片数量很多，显示总数提示 */}
      {srcs.length > 9 && (
        <div className="mt-1 text-center text-sm text-gray-500">
          共 {srcs.length} 张图片
        </div>
      )}
    </div>
  );
};

export default MultiImageGrid; 