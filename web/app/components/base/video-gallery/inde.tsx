import React, { memo, useEffect, useRef } from 'react';
import { Space } from 'antd';
import {
  DownloadOutlined,
  LeftOutlined,
  RightOutlined,
  PauseOutlined,
  PlayCircleOutlined,
  SoundOutlined,
  MutedOutlined,
} from '@ant-design/icons';

interface VideoGalleryProps {
  srcs: string[];
  thumbnailHeight?: number;
  thumbnailWidth?: number;
}

const VideoGallery: React.FC<VideoGalleryProps> = ({
  srcs,
  thumbnailHeight = 200,
  thumbnailWidth = 300,
}) => {
  const [current, setCurrent] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [muted, setMuted] = React.useState(true);

  // 使用 useRef 创建一个数组来存储视频引用
  const videoRefs = useRef<(HTMLVideoElement | null)[]>(Array(srcs.length).fill(null));

  useEffect(() => {
    // 确保 videoRefs.current 的长度与 srcs 一致
    if (srcs.length !== videoRefs.current.length) {
      videoRefs.current = Array(srcs.length).fill(null);
    }
  }, [srcs]);

  const onDownload = () => {
    const url = srcs[current];
    const suffix = url.slice(url.lastIndexOf('.'));
    const filename = `video-${Date.now()}${suffix}`;

    fetch(url)
      .then((response) => response.blob())
      .then((blob) => {
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        URL.revokeObjectURL(blobUrl);
        link.remove();
      });
  };

  const togglePlay = () => {
    if (videoRefs.current[current]) {
      if (playing) {
        videoRefs.current[current]?.pause();
      } else {
        videoRefs.current[current]?.play();
      }
      setPlaying(!playing);
    }
  };

  const toggleMute = () => {
    if (videoRefs.current[current]) {
      videoRefs.current[current]!.muted = !muted;
      setMuted(!muted);
    }
  };

  const handleVideoEnd = () => {
    setPlaying(false);
  };

  const handleVideoClick = (index: number) => {
    setCurrent(index);
    if (playing) {
      videoRefs.current[current]?.pause();
      videoRefs.current[index]?.play();
    }
  };

  const videoRefCallback = React.useCallback(
    (el: HTMLVideoElement | null) => {
      if (el) {
        videoRefs.current[current] = el; // 更新当前索引的视频引用
      } else {
        videoRefs.current[current] = null; // 如果元素被卸载，清空引用
      }
    },
    [current] // 确保在 current 变化时更新回调函数
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Main video player */}
      <div className="relative">
        <video
          ref={videoRefCallback} // 修复：动态更新当前索引的引用
          src={srcs[current]}
          className="w-full rounded-lg"
          style={{
            height: `${thumbnailHeight}px`,
            width: `${thumbnailWidth}px`,
            objectFit: 'cover',
          }}
          onClick={togglePlay}
          onEnded={handleVideoEnd}
          muted={muted}
        />
        <div className="absolute bottom-2 left-0 right-0 flex justify-center">
          <Space
            className="bg-black/70 px-3 py-2 rounded-lg [&>.anticon]:text-white [&>.anticon]:text-lg [&>.anticon]:cursor-pointer [&>.anticon]:hover:text-blue-400"
          >
            {srcs.length > 1 && (
              <>
                <LeftOutlined onClick={() => {
                  const newIndex = (current - 1 + srcs.length) % srcs.length;
                  setCurrent(newIndex);
                  if (playing) {
                    videoRefs.current[current]?.pause();
                    videoRefs.current[newIndex]?.play();
                  }
                }} />
                <RightOutlined onClick={() => {
                  const newIndex = (current + 1) % srcs.length;
                  setCurrent(newIndex);
                  if (playing) {
                    videoRefs.current[current]?.pause();
                    videoRefs.current[newIndex]?.play();
                  }
                }} />
              </>
            )}
            {playing ? (
              <PauseOutlined onClick={togglePlay} />
            ) : (
              <PlayCircleOutlined onClick={togglePlay} />
            )}
            {muted ? (
              <MutedOutlined onClick={toggleMute} />
            ) : (
              <SoundOutlined onClick={toggleMute} />
            )}
            <DownloadOutlined onClick={onDownload} />
          </Space>
        </div>
      </div>

      {/* Video thumbnails */}
      {srcs.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          {srcs.map((src, index) => (
            <div
              key={src}
              className={`relative cursor-pointer transition-transform duration-200 hover:scale-105 ${index === current ? 'ring-2 ring-blue-500' : ''}`}
              onClick={() => handleVideoClick(index)}
            >
              <video
                src={src}
                className="rounded-lg"
                style={{
                  height: `${thumbnailHeight * 0.6}px`,
                  width: `${thumbnailWidth * 0.6}px`,
                  objectFit: 'cover',
                }}
                muted
              />
              {index === current && playing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <PlayCircleOutlined className="text-white text-2xl" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface VideoBlockProps {
  node: {
    children: Array<{
      properties?: {
        src: string;
      };
    }>;
  };
}

const VideoBlock: React.FC<VideoBlockProps> = memo(({ node }) => {
  const srcs = node.children
    .filter((child) => 'properties' in child)
    .map((child) => (child as any).properties.src);

  if (srcs.length === 0) return null;

  return <VideoGallery key={srcs.join()} srcs={srcs} />;
});

VideoBlock.displayName = 'VideoBlock';

export default VideoBlock;