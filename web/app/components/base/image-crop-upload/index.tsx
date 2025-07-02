'use client'

import React, { useState, useCallback, useRef } from 'react';
import Cropper, { Area } from 'react-easy-crop';
import { Button } from '../../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog';
import { Slider } from '../../ui/slider';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent } from '../../ui/card';
import { Upload, RotateCw, ZoomIn, Download, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface ImageCropUploadProps {
  onUpload: (file: File) => Promise<void>;
  maxFileSize?: number; // 最大文件大小 (MB)
  quality?: number; // 压缩质量 0-1
  outputFormat?: 'jpeg' | 'png' | 'webp';
  cropAspectRatio?: number; // 裁剪比例，例如 1 为正方形，16/9 为宽屏
  cropShape?: 'rect' | 'round';
  maxWidth?: number; // 输出图片最大宽度
  maxHeight?: number; // 输出图片最大高度
  className?: string;
  children?: React.ReactNode;
}

interface CropAreaPixels {
  x: number;
  y: number;
  width: number;
  height: number;
}

const ImageCropUpload: React.FC<ImageCropUploadProps> = ({
  onUpload,
  maxFileSize = 10,
  quality = 0.8,
  outputFormat = 'jpeg',
  cropAspectRatio,
  cropShape = 'rect',
  maxWidth = 1920,
  maxHeight = 1080,
  className = '',
  children
}) => {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(0.5);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<CropAreaPixels | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [originalFileName, setOriginalFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件选择
  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件大小
    if (file.size > maxFileSize * 1024 * 1024) {
      toast.error(`文件大小不能超过 ${maxFileSize}MB`);
      return;
    }

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      toast.error('请选择图片文件');
      return;
    }

    setOriginalFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setIsDialogOpen(true);
      // 重置裁剪参数
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
    };
    reader.readAsDataURL(file);
  }, [maxFileSize]);

  // 裁剪区域改变时的回调
  const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  // 创建裁剪后的图片
  const createCroppedImage = useCallback(async (
    imageSrc: string,
    pixelCrop: CropAreaPixels,
    rotation = 0,
    flip = { horizontal: false, vertical: false }
  ): Promise<Blob> => {
    const image = new Image();
    image.src = imageSrc;
    
    return new Promise((resolve, reject) => {
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        // 计算输出尺寸
        const { width: cropWidth, height: cropHeight } = pixelCrop;
        let outputWidth = cropWidth;
        let outputHeight = cropHeight;

        // 如果设置了最大尺寸，按比例缩放
        if (maxWidth && outputWidth > maxWidth) {
          outputHeight = (outputHeight * maxWidth) / outputWidth;
          outputWidth = maxWidth;
        }
        if (maxHeight && outputHeight > maxHeight) {
          outputWidth = (outputWidth * maxHeight) / outputHeight;
          outputHeight = maxHeight;
        }

        canvas.width = outputWidth;
        canvas.height = outputHeight;

        // 设置背景色（白色填充）
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, outputWidth, outputHeight);

        // 应用旋转
        ctx.translate(outputWidth / 2, outputHeight / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1);

        // 计算图片在裁剪区域中的实际位置和大小
        const sourceX = Math.max(0, pixelCrop.x);
        const sourceY = Math.max(0, pixelCrop.y);
        const sourceWidth = Math.min(image.width - sourceX, pixelCrop.width);
        const sourceHeight = Math.min(image.height - sourceY, pixelCrop.height);
        
        // 计算目标绘制位置
        const destX = (sourceX - pixelCrop.x) * (outputWidth / pixelCrop.width);
        const destY = (sourceY - pixelCrop.y) * (outputHeight / pixelCrop.height);
        const destWidth = sourceWidth * (outputWidth / pixelCrop.width);
        const destHeight = sourceHeight * (outputHeight / pixelCrop.height);

        // 绘制裁剪后的图片
        if (sourceWidth > 0 && sourceHeight > 0) {
          ctx.drawImage(
            image,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            destX - outputWidth / 2,
            destY - outputHeight / 2,
            destWidth,
            destHeight
          );
        }

        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        }, `image/${outputFormat}`, quality);
      };
      
      image.onerror = () => {
        reject(new Error('Failed to load image'));
      };
    });
  }, [maxWidth, maxHeight, outputFormat, quality]);

  // 处理裁剪上传
  const handleCropUpload = useCallback(async () => {
    if (!croppedAreaPixels || !imageSrc) return;

    setIsUploading(true);
    try {
      const croppedImageBlob = await createCroppedImage(
        imageSrc,
        croppedAreaPixels,
        rotation
      );

      // 创建新的文件对象
      const fileExtension = outputFormat === 'jpeg' ? 'jpg' : outputFormat;
      const fileName = originalFileName.replace(/\.[^/.]+$/, '') + `_cropped.${fileExtension}`;
      const croppedFile = new File([croppedImageBlob], fileName, {
        type: `image/${outputFormat}`,
      });

      await onUpload(croppedFile);
      
      // 上传成功后重置状态
      setIsDialogOpen(false);
      setImageSrc('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch {
      toast.error('上传失败，请重试');
    } finally {
      setIsUploading(false);
    }
  }, [croppedAreaPixels, imageSrc, rotation, onUpload, originalFileName, outputFormat, createCroppedImage]);

  // 预览裁剪结果
  const handlePreview = useCallback(async () => {
    if (!croppedAreaPixels || !imageSrc) return;

    try {
      const croppedImageBlob = await createCroppedImage(
        imageSrc,
        croppedAreaPixels,
        rotation
      );

      const url = URL.createObjectURL(croppedImageBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'preview.jpg';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('预览失败');
    }
  }, [croppedAreaPixels, imageSrc, rotation, createCroppedImage]);

  // 关闭对话框
  const handleClose = useCallback(() => {
    setIsDialogOpen(false);
    setImageSrc('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  return (
    <>
      {/* 上传触发器 */}
      <div className={className}>
        {children ? (
          <div onClick={() => fileInputRef.current?.click()}>
            {children}
          </div>
        ) : (
          <Card className="border-dashed border-2 border-muted-foreground/25 hover:border-muted-foreground/50 cursor-pointer transition-colors">
            <CardContent className="flex flex-col items-center justify-center p-6 space-y-2">
              <Upload className="h-8 w-8 text-muted-foreground" />
              <div className="text-sm text-muted-foreground text-center">
                <span className="font-medium">点击上传图片</span>
                <br />
                支持 JPG、PNG 格式，最大 {maxFileSize}MB
              </div>
            </CardContent>
          </Card>
        )}
        
        <Input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* 裁剪对话框 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>图片裁剪</DialogTitle>
          </DialogHeader>
          
          <div className="flex flex-col space-y-4">
            {/* 裁剪区域 */}
            <div className="relative h-96 bg-gray-100 rounded-lg overflow-hidden">
              {imageSrc && (
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={cropAspectRatio}
                  cropShape={cropShape}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                  showGrid={true}
                  restrictPosition={false}
                  minZoom={0.5}
                  maxZoom={3}
                  style={{
                    containerStyle: {
                      background: '#f3f4f6',
                      borderRadius: '0.5rem',
                    },
                    mediaStyle: {
                      backgroundColor: 'transparent',
                    },
                    cropAreaStyle: {
                      border: '2px solid #3b82f6',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    }
                  }}
                />
              )}
            </div>

            {/* 控制面板 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 缩放控制 */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <ZoomIn className="h-4 w-4" />
                  缩放: {Math.round(zoom * 100)}%
                </Label>
                <Slider
                  value={[zoom]}
                  onValueChange={(value) => setZoom(value[0])}
                  min={0.5}
                  max={3}
                  step={0.1}
                  className="w-full"
                />
              </div>

              {/* 旋转控制 */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <RotateCw className="h-4 w-4" />
                  旋转: {rotation}°
                </Label>
                <Slider
                  value={[rotation]}
                  onValueChange={(value) => setRotation(value[0])}
                  min={-180}
                  max={180}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="flex justify-between">
            <div className="flex gap-2">
              <Button
                variant="outline" 
                onClick={handlePreview}
                disabled={!croppedAreaPixels}
              >
                <Download className="h-4 w-4 mr-2" />
                预览
              </Button>
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClose}>
                <X className="h-4 w-4 mr-2" />
                取消
              </Button>
              <Button
                onClick={handleCropUpload}
                disabled={!croppedAreaPixels || isUploading}
              >
                {isUploading ? '上传中...' : '确认上传'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ImageCropUpload;