import React from 'react';
import {
  DownloadOutlined,
  LeftOutlined,
  RightOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  SwapOutlined,
  UndoOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from '@ant-design/icons';
import { Image, message, Space } from 'antd';

interface ImageGalleryProps {
  srcs: string[];
  thumbnailHeight?: number;
  thumbnailWidth?: number;
  maxWidth?: string | number;
  maxHeight?: string | number;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  srcs,
  thumbnailHeight = 150,
  thumbnailWidth = 200,
  maxWidth = '50vw',
  maxHeight = '40vh',
}) => {
  const [current, setCurrent] = React.useState(0);
  const [messageApi, contextHolder] = message.useMessage();

  const downloadWithFetch = async (url : string, filename : string) => {
    try {
      const response = await fetch(url, {
        mode: 'cors',
        cache: 'no-cache',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.style.display = 'none';

      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
        link.remove();
      }, 100);
    } catch (error) {
      throw error;
    }
  };

  const getFileExtension = (url : string) => {
    const suffixMatch = url.match(/\.(jpe?g|png|gif|webp|bmp|svg|pdf)$/i);
    return suffixMatch ? suffixMatch[0] : '.jpg';
  };

  const downloadWithCanvas = async (url: string, filename: string) => {
    return new Promise<void>((resolve, reject) => {
      const img = document.createElement('img');
      img.crossOrigin = 'Anonymous'; // This is important for CORS
      
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('Could not get canvas context');
          }
          
          ctx.drawImage(img, 0, 0);
          
          canvas.toBlob((blob) => {
            if (!blob) {
              throw new Error('Canvas to blob conversion failed');
            }
            
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = filename;
            link.style.display = 'none';
            
            document.body.appendChild(link);
            link.click();
            
            setTimeout(() => {
              URL.revokeObjectURL(blobUrl);
              link.remove();
              resolve();
            }, 100);
          }, 'image/png'); // You can change the format if needed
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = () => {
        reject(new Error('Image loading failed'));
      };
      
      img.src = url;
    });
  };
  

  
  const onDownload = async () => {
    if (!srcs || srcs.length === 0 || current === undefined || current >= srcs.length) {
      messageApi.error('没有可下载的图片');
      return;
    }

    const url = srcs[current];
    const filename = `image-${Date.now()}${getFileExtension(url)}`;
  
      try {
        // Fall back to canvas method
        await downloadWithCanvas(url, filename);
        messageApi.success('下载开始');
      } catch  {
        try {
          // Final fallback to fetch
          await downloadWithFetch(url, filename);
          messageApi.success('下载开始');
        } catch {
          messageApi.error('下载失败, 请手动下载');
        }
      }
    
  };


  return (
    <div className="flex flex-col gap-3 w-full"> 
      {contextHolder}
      <div className="flex justify-start items-center mb-3 w-full">
        <div className="w-full max-w-full overflow-hidden flex justify-start">
          <Image
            src={srcs[0]}
            className="object-contain rounded cursor-pointer transition-all duration-300"
            style={{
              maxWidth: maxWidth,
              maxHeight: maxHeight,
              width: 'auto',
              height: 'auto',
            }}
            preview={{
              src: srcs[0],
              toolbarRender: (
                _,
                {
                  transform: { scale },
                  actions: {
                    onActive,
                    onFlipY,
                    onFlipX,
                    onRotateLeft,
                    onRotateRight,
                    onZoomOut,
                    onZoomIn,
                    onReset,
                  },
                }
              ) => (
                <Space 
                  size={12} 
                  className="bg-gray-700/70 px-3 py-2 rounded [&>.anticon]:text-white [&>.anticon]:text-lg [&>.anticon]:cursor-pointer [&>.anticon]:hover:text-blue-400"
                >
                  {srcs.length > 1 && (
                    <>
                      <LeftOutlined onClick={() => {
                        onActive?.(-1);
                        setCurrent((prev) => (prev - 1 + srcs.length) % srcs.length);
                      }} />
                      <RightOutlined onClick={() => {
                        onActive?.(1);
                        setCurrent((prev) => (prev + 1) % srcs.length);
                      }} />
                    </>
                  )}
                  <DownloadOutlined onClick={onDownload} />
                  <SwapOutlined rotate={90} onClick={onFlipY} />
                  <SwapOutlined onClick={onFlipX} />
                  <RotateLeftOutlined onClick={onRotateLeft} />
                  <RotateRightOutlined onClick={onRotateRight} />
                  <ZoomOutOutlined disabled={scale === 1} onClick={onZoomOut} />
                  <ZoomInOutlined disabled={scale === 50} onClick={onZoomIn} />
                  <UndoOutlined onClick={onReset} />
                </Space>
              ),
            }}
          />
        </div>
      </div>

      {/* Smaller thumbnails for other images */}
      {srcs.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 w-full">
          {srcs.slice(1).map((item) => (
            <div 
              key={item} 
              className="m-1 transition-transform duration-200 hover:scale-105"
              style={{
                maxWidth: `calc(${thumbnailWidth}px * 0.7)`,
                maxHeight: `calc(${thumbnailHeight}px * 0.7)`,
                width: 'auto',
                height: 'auto',
              }}
            >
              <Image
                src={item}
                className="object-contain rounded cursor-pointer transition-all duration-300"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  width: 'auto',
                  height: 'auto',
                }}
                preview={{
                  src: item,
                  toolbarRender: (
                    _,
                    {
                      transform: { scale },
                      actions: {
                        onActive,
                        onFlipY,
                        onFlipX,
                        onRotateLeft,
                        onRotateRight,
                        onZoomOut,
                        onZoomIn,
                        onReset,
                      },
                    }
                  ) => (
                    <Space 
                      size={12} 
                      className="bg-black/50 px-3 py-2 rounded [&>.anticon]:text-white [&>.anticon]:text-lg [&>.anticon]:cursor-pointer [&>.anticon]:hover:text-blue-400"
                    >
                      <LeftOutlined onClick={() => {
                        onActive?.(-1);
                        setCurrent((prev) => (prev - 1 + srcs.length) % srcs.length);
                      }} />
                      <RightOutlined onClick={() => {
                        onActive?.(1);
                        setCurrent((prev) => (prev + 1) % srcs.length);
                      }} />
                      <DownloadOutlined onClick={onDownload} />
                      <SwapOutlined rotate={90} onClick={onFlipY} />
                      <SwapOutlined onClick={onFlipX} />
                      <RotateLeftOutlined onClick={onRotateLeft} />
                      <RotateRightOutlined onClick={onRotateRight} />
                      <ZoomOutOutlined disabled={scale === 1} onClick={onZoomOut} />
                      <ZoomInOutlined disabled={scale === 50} onClick={onZoomIn} />
                      <UndoOutlined onClick={onReset} />
                    </Space>
                  ),
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface ImgProps {
  src: string;
  thumbnailHeight?: number;
  thumbnailWidth?: number;
  maxWidth?: string | number;
  maxHeight?: string | number;
}

const Img: React.FC<ImgProps> = ({
  src,
  thumbnailHeight = 150,
  thumbnailWidth = 200,
  maxWidth = '100%',
  maxHeight = 'auto',
}) => {
  return (
    <ImageGallery
      srcs={[src]}
      thumbnailHeight={thumbnailHeight}
      thumbnailWidth={thumbnailWidth}
      maxWidth={maxWidth}
      maxHeight={maxHeight}
    />
  );
};

Img.displayName = 'Img';

export default Img;