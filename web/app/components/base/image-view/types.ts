export interface ImageViewProps {
  /** 图片地址（必填） */
  src: string;
  /** 图片描述 */
  alt?: string;
  /** 图片宽度 */
  width?: number;
  /** 图片高度 */
  height?: number;
  /** 自定义样式类 */
  className?: string;
  /** Next.js 图片优先级 */
  priority?: boolean;
  /** 填充父容器 */
  fill?: boolean;
  /** 响应式尺寸配置 */
  sizes?: string;
  /** 图片质量 (1-100) */
  quality?: number;
  /** 占位符类型 */
  placeholder?: "blur" | "empty";
  /** 模糊占位符数据 */
  blurDataURL?: string;
}

export interface ImageViewState {
  /** 是否打开全屏查看 */
  isOpen: boolean;
  /** 图片旋转角度 */
  rotation: number;
  /** 是否处于全屏模式 */
  isFullscreen: boolean;
}

export interface TransformControls {
  /** 放大 */
  zoomIn: () => void;
  /** 缩小 */
  zoomOut: () => void;
  /** 重置变换 */
  resetTransform: () => void;
} 