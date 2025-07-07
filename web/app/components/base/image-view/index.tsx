"use client";
import React, { useCallback } from "react";
import { Image, Space } from "antd";
import {
    DownloadOutlined,
    RotateLeftOutlined,
    RotateRightOutlined,
    SwapOutlined,
    UndoOutlined,
    ZoomInOutlined,
    ZoomOutOutlined,
} from '@ant-design/icons';
import cn from "@/utils/classnames";
import { Download } from "lucide-react";
import toast from "react-hot-toast";
import "./index.css";
import copy from "copy-to-clipboard";
import { v4 as uuidv4 } from 'uuid'

interface ImageViewProps {
    /** 图片地址（必填） */
    src: string;
    /** 图片描述 */
    alt?: string;
    /** 图片宽度 */
    width?: number | string;
    /** 图片高度 */
    height?: number | string;
    /** 最大宽度 */
    maxWidth?: number | string;
    /** 最大高度 */
    maxHeight?: number | string;
    /** 自定义样式类 */
    className?: string;
    /** 是否显示下载按钮 */
    showDownload?: boolean;
    /** 是否在图片外部显示下载按钮 */
    showExternalDownload?: boolean;
    /** 下载文件名 */
    downloadName?: string;
    /** 预览配置 */
    preview?: boolean | {
        visible?: boolean;
        onVisibleChange?: (visible: boolean, prevVisible: boolean) => void;
        getContainer?: string | HTMLElement | (() => HTMLElement);
        src?: string;
        mask?: React.ReactNode;
        maskClassName?: string;
        current?: number;
        countRender?: (current: number, total: number) => React.ReactNode;
        scaleStep?: number;
        minScale?: number;
        maxScale?: number;
        closeIcon?: React.ReactNode;
        forceRender?: boolean;
        toolbarRender?: (
            originalNode: React.ReactElement,
            info: {
                transform: {
                    x: number;
                    y: number;
                    rotate: number;
                    scale: number;
                };
                actions: {
                    onActive?: (offset: number) => void;
                    onFlipY: () => void;
                    onFlipX: () => void;
                    onRotateLeft: () => void;
                    onRotateRight: () => void;
                    onZoomOut: () => void;
                    onZoomIn: () => void;
                    onReset: () => void;
                };
                current: number;
                total: number;
            }
        ) => React.ReactNode;
    };
    /** 占位符 */
    placeholder?: React.ReactNode;
    /** 预览图片失败时显示的内容 */
    fallback?: string;
    /** 加载完成的回调 */
    onLoad?: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void;
    /** 加载失败的回调 */
    onError?: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void;
}

const ImageView: React.FC<ImageViewProps> = ({
    src,
    alt = "图片",
    width,
    height,
    maxWidth,
    maxHeight,
    className,
    showDownload = true,
    showExternalDownload = false,
    downloadName,
    preview = true,
    placeholder,
    fallback,
    onLoad,
    onError
}) => {

    

    const handleDownload = useCallback(() => {
        const url = src;

        // 获取文件扩展名
        const getFileExtension = (url: string): string => {
            // 如果是base64，从MIME类型中提取扩展名
            if (url.startsWith('data:')) {
                const mimeMatch = url.match(/data:image\/([^;]+)/);
                if (mimeMatch) {
                    const mimeType = mimeMatch[1];
                    return mimeType === 'jpeg' ? '.jpg' : `.${mimeType}`;
                }
                return '.jpg';
            }
            // 从URL中提取扩展名
            const urlWithoutQuery = url.split('?')[0];
            const lastDotIndex = urlWithoutQuery.lastIndexOf('.');
            return lastDotIndex > -1 ? urlWithoutQuery.slice(lastDotIndex) : '.jpg';
        };

        // 从URL中提取原始文件名
        const getOriginalFileName = (url: string): string | null => {
            try {
                if (url.startsWith('data:')) {
                    return null; // base64图片没有原始文件名
                }

                // 移除查询参数和片段标识符
                const urlWithoutQuery = url.split('?')[0].split('#')[0];

                // 提取文件名
                const pathParts = urlWithoutQuery.split('/');
                const fileName = pathParts[pathParts.length - 1];

                // 检查是否是有效的文件名（包含扩展名）
                if (fileName && fileName.includes('.') && fileName.length > 0) {
                    // 解码URL编码的字符
                    return decodeURIComponent(fileName);
                }

                return null;
            } catch {
                return null;
            }
        };

        // 检查是否为SVG图片
        const isSvgImage = (url: string): boolean => {
            if (url.startsWith('data:')) {
                return url.includes('data:image/svg+xml');
            }
            return url.toLowerCase().includes('.svg') || url.toLowerCase().includes('svg');
        };

        // 处理SVG下载（转换为PNG）
        const downloadSvgAsPng = (svgString: string, filename: string) => {
            try {
                const parser = new DOMParser();
                const svgDoc = parser.parseFromString(svgString, 'image/svg+xml');
                const svgElement = svgDoc.documentElement;

                // 检查SVG解析是否成功
                const parserError = svgDoc.querySelector('parsererror');
                if (parserError) {
                    throw new Error('SVG解析失败');
                }

                let width = 300;
                let height = 300;

                const widthAttr = svgElement.getAttribute('width');
                const heightAttr = svgElement.getAttribute('height');

                if (widthAttr) {
                    const parsedWidth = parseFloat(widthAttr);
                    if (!isNaN(parsedWidth)) {
                        width = parsedWidth;
                    }
                }

                if (heightAttr) {
                    const parsedHeight = parseFloat(heightAttr);
                    if (!isNaN(parsedHeight)) {
                        height = parsedHeight;
                    }
                }

                // 提升清晰度：使用更高的分辨率倍数
                const scaleFactor = 8; // 8倍分辨率提升清晰度
                const canvas = document.createElement('canvas');
                canvas.width = width * scaleFactor;
                canvas.height = height * scaleFactor;
                const context = canvas.getContext('2d');

                if (context) {
                    // 启用高质量图像渲染
                    context.imageSmoothingEnabled = true;
                    context.imageSmoothingQuality = 'high';
                    
                    const img = document.createElement('img');
                    img.onload = () => {
                        try {
                            // 使用高分辨率绘制
                            context.drawImage(img, 0, 0, width * scaleFactor, height * scaleFactor);
                            // 使用最高质量导出PNG
                            const dataUrl = canvas.toDataURL('image/png', 1.0);
                            const link = document.createElement('a');
                            link.href = dataUrl;
                            // 将SVG文件名的扩展名改为PNG
                            const pngFilename = filename.replace(/\.svg$/i, '.png');
                            link.download = pngFilename;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            toast.success('下载图片成功');
                        } catch (error) {
                            console.error('SVG转换PNG失败:', error);
                            toast.error('SVG转换失败');
                        }
                    };
                    img.onerror = (error) => {
                        console.error('SVG图片加载失败:', error);
                        toast.error('SVG转换失败');
                    };
                    
                    // 创建SVG的data URL，支持utf8格式
                    const svgDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
                    img.src = svgDataUrl;
                } else {
                    throw new Error('无法创建canvas上下文');
                }
            } catch (error) {
                console.error('SVG处理失败:', error);
                toast.error('SVG处理失败');
            }
        };

        const suffix = getFileExtension(url);
        const originalFileName = getOriginalFileName(url);

        // 生成最终文件名：优先级 downloadName > 原文件名 > UUID
        let filename: string;
        if (downloadName) {
            filename = downloadName;
        } else if (originalFileName) {
            filename = originalFileName;
        } else {
            filename = `${uuidv4()}${suffix}`;
        }

        // 处理base64图片
        if (url.startsWith('data:')) {
            try {
                // 如果是SVG base64，转换为PNG下载
                if (isSvgImage(url)) {
                    let svgString: string;
                    
                    // 处理不同的SVG data URL格式
                    if (url.includes(';utf8,')) {
                        // 格式: data:image/svg+xml;utf8,<svg>...</svg>
                        svgString = decodeURIComponent(url.split(';utf8,')[1]);
                    } else if (url.includes(';base64,')) {
                        // 格式: data:image/svg+xml;base64,<base64>
                        const svgData = url.split(',')[1];
                        svgString = decodeURIComponent(escape(atob(svgData)));
                    } else {
                        // 格式: data:image/svg+xml,<svg>...</svg>
                        svgString = decodeURIComponent(url.split(',')[1]);
                    }
                    
                    const pngFilename = filename.replace(/\.svg$/i, '.png');
                    downloadSvgAsPng(svgString, pngFilename);
                    return;
                }

                const link = document.createElement("a");
                link.href = url;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                toast.success('下载图片成功');
            } catch (error) {
                console.error('下载base64图片失败:', error);
                toast.error('下载图片失败');
            }
            return;
        }

        // 处理普通URL图片
        fetch(url)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.blob();
            })
            .then((blob) => {
                // 根据blob的实际类型确定正确的扩展名
                const actualMimeType = blob.type;
                let correctExtension = suffix;

                if (actualMimeType) {
                    const mimeToExt: { [key: string]: string } = {
                        'image/jpeg': '.jpg',
                        'image/jpg': '.jpg',
                        'image/png': '.png',
                        'image/gif': '.gif',
                        'image/webp': '.webp',
                        'image/svg+xml': '.svg',
                        'image/bmp': '.bmp',
                        'image/tiff': '.tiff',
                        'image/ico': '.ico'
                    };
                    correctExtension = mimeToExt[actualMimeType] || suffix;
                }

                // 更新文件名使用正确的扩展名
                let correctFilename: string;
                if (downloadName) {
                    correctFilename = downloadName;
                } else if (originalFileName) {
                    // 如果原文件名的扩展名不正确，替换为正确的扩展名
                    const nameWithoutExt = originalFileName.replace(/\.[^/.]+$/, "");
                    correctFilename = `${nameWithoutExt}${correctExtension}`;
                } else {
                    correctFilename = `${uuidv4()}${correctExtension}`;
                }

                // 如果是SVG，转换为PNG下载
                if (actualMimeType === 'image/svg+xml' || isSvgImage(url)) {
                    blob.text().then(svgString => {
                        const pngFilename = correctFilename.replace(/\.svg$/i, '.png');
                        downloadSvgAsPng(svgString, pngFilename);
                    }).catch((error) => {
                        console.error('SVG文本读取失败:', error);
                        toast.error('SVG处理失败');
                    });
                    return;
                }

                const blobUrl = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = blobUrl;
                link.download = correctFilename;
                document.body.appendChild(link);
                link.click();

                // 清理资源
                setTimeout(() => {
                    URL.revokeObjectURL(blobUrl);
                    document.body.removeChild(link);
                }, 100);

                toast.success('下载图片成功');
            })
            .catch(() => {
                // 备用方案：直接链接下载
                try {
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = filename;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";

                    // 添加referrerPolicy以避免某些网站的防盗链
                    link.referrerPolicy = "no-referrer";

                    document.body.appendChild(link);
                    link.click();

                    setTimeout(() => {
                        document.body.removeChild(link);
                    }, 100);

                    toast.success('已尝试下载图片，如果失败请右键保存');
                } catch {
                    // 最后的备用方案：在新窗口打开
                    try {
                        const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
                        if (newWindow) {
                            toast.success('已在新窗口打开图片，请右键保存');
                        } else {
                            throw new Error('弹窗被阻止');
                        }
                    } catch {
                        toast.error('下载图片失败，请检查图片链接或网络连接');
                        // 复制链接到剪贴板作为最后手段
                        try {
                            copy(url);
                            toast.success('图片链接已复制到剪贴板');
                        } catch {
                            toast.error('无法下载图片，请手动访问链接');
                        }
                    }
                }
            });
    }, [src, downloadName]);

    // 工具栏样式
    const toolbarIconStyle = {
        color: '#ffffff',
        fontSize: '18px',
        cursor: 'pointer',
        padding: '4px',
        borderRadius: '4px',
        transition: 'background-color 0.2s',
    };

    const disabledIconStyle = {
        ...toolbarIconStyle,
        color: '#666',
        cursor: 'not-allowed'
    };

    // 自定义工具栏渲染
    const renderToolbar = (
        _: React.ReactElement,
        {
            transform: { scale },
            actions: {
                onFlipY,
                onFlipX,
                onRotateLeft,
                onRotateRight,
                onZoomOut,
                onZoomIn,
                onReset,
            },
        }: {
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
        },
    ) => (
        <Space size={12} className="image-preview-toolbar">
            {/* 下载按钮 */}
            {showDownload && (
                <DownloadOutlined
                    onClick={handleDownload}
                    style={toolbarIconStyle}
                    title="下载图片"
                />
            )}

            {/* 翻转 */}
            <SwapOutlined
                onClick={onFlipX}
                style={toolbarIconStyle}
                title="水平翻转"
            />
            <SwapOutlined
                rotate={90}
                onClick={onFlipY}
                style={toolbarIconStyle}
                title="垂直翻转"
            />

            {/* 旋转 */}
            <RotateLeftOutlined
                onClick={onRotateLeft}
                style={toolbarIconStyle}
                title="向左旋转"
            />
            <RotateRightOutlined
                onClick={onRotateRight}
                style={toolbarIconStyle}
                title="向右旋转"
            />

            {/* 缩放 */}
            <ZoomOutOutlined
                onClick={onZoomOut}
                style={scale === 1 ? disabledIconStyle : toolbarIconStyle}
                title="缩小"
            />
            <ZoomInOutlined
                onClick={onZoomIn}
                style={scale === 50 ? disabledIconStyle : toolbarIconStyle}
                title="放大"
            />

            {/* 重置 */}
            <UndoOutlined
                onClick={onReset}
                style={toolbarIconStyle}
                title="重置"
            />
        </Space>
    );

    const previewConfig = preview === false ? false : {
        ...(typeof preview === "object" ? preview : {}),
        toolbarRender: renderToolbar
    };

    return (
        <div className={cn("relative inline-block m-0 p-0", className)}>
            <div className={cn("relative group m-0 p-0", showExternalDownload ? "mb-4" : "")}>
                <Image
                    src={src}
                    alt={alt}
                    width={width}
                    height={height}
                    preview={previewConfig}
                    placeholder={placeholder}
                    fallback={fallback}
                    onLoad={onLoad}
                    onError={onError}
                    className="object-cover m-0 p-0"
                    style={{ 
                        margin: 0, 
                        padding: 0, 
                        display: 'block',
                        maxWidth: maxWidth,
                        maxHeight: maxHeight
                    }}
                />

                {/* 当禁用预览时，在图片上方显示下载按钮 */}
                {showDownload && preview === false && (
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div
                            className="bg-black/40 backdrop-blur-sm rounded-full p-2 cursor-pointer hover:bg-black/70 transition-colors"
                            onClick={handleDownload}
                            title="下载图片"
                        >
                            <Download
                                className="size-3 text-white"
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageView;
