import React from 'react';

interface FileIconProps {
  extension: string; // 文件扩展名（如 "PDF"、"py"）
  className?: string; // 可选 CSS 类名
  alt?: string; // 可选替代文本
}

const FileIcon: React.FC<FileIconProps> = ({ 
  extension, 
  className = '', 
  alt = 'file icon' 
}) => {
  // 定义扩展名到图标类别的映射（全部小写）
  const iconMap: { [key: string]: string[] } = {
    code: ['cpp', 'c', 'java', 'js', 'py', 'ts', 'go', 'rs', 'sh'],
    doc: ['doc', 'docx', 'odt', 'rtf'],
    excel: ['xls', 'xlsx', 'csv', 'ods'],
    html: ['html', 'htm', 'xhtml'],
    pdf: ['pdf'],
    ppt: ['ppt', 'pptx', 'odp'],
    txt: ['txt', 'md', 'log', 'conf', 'ini'],
    img: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'],
  };

  // 定义图标类别到 SVG 路径的映射
  const iconPaths: { [key: string]: string } = {
    code: '/assets/Code.svg',
    doc: '/assets/Doc.svg',
    excel: '/assets/Excel.svg',
    html: '/assets/Html.svg',
    pdf: '/assets/PDF.svg',
    ppt: '/assets/PPT.svg',
    txt: '/assets/TXT.svg',
    img: '/assets/img.svg',
  };

  // 获取文件扩展名对应的图标类别（统一转小写比较）
  const getIconCategory = (ext: string): string => {
    const lowerExt = ext.toLowerCase(); // 统一转小写
    for (const [category, extensions] of Object.entries(iconMap)) {
      if (extensions.includes(lowerExt)) {
        return category;
      }
    }
    return 'txt'; // 默认返回 txt 图标
  };

  const category = getIconCategory(extension);
  const iconPath = iconPaths[category];

  return (
    <img 
      src={iconPath} 
      className={className} 
      alt={`${alt} (${extension.toLowerCase()})`} 
      aria-hidden="true"
      draggable="false"
    />
  );
};

export default FileIcon;