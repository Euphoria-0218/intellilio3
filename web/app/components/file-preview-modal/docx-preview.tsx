import React, { memo, useState, useCallback, useEffect, useRef } from 'react';
import { ZoomIn, ZoomOut, Download, X } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import FileIcon from '../base/file-icons';
import * as docx from 'docx-preview';

interface DocxPreviewProps {
    url: string; // 可能是blob URL或正常链接
    filename: string;
    onClose: () => void;
    onDownload?: () => void;
}

const DocxPreview: React.FC<DocxPreviewProps> = memo(({ 
    url, 
    filename, 
    onClose, 
    onDownload 
}) => {
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [scale, setScale] = useState<number>(1.0);
    const containerRef = useRef<HTMLDivElement>(null);

    const renderWordDocument = useCallback(async () => {
        if (!containerRef.current) {
            return;
        }

        try {
            setLoading(true);
            setError(null);
            containerRef.current.innerHTML = '';

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const blobToRender = await response.blob();

            // 验证文件大小
            if (blobToRender.size === 0) {
                throw new Error('文件为空');
            }
            
            if (blobToRender.size > 50 * 1024 * 1024) { // 50MB限制
                throw new Error('文件过大，建议下载后查看');
            }

            // 渲染选项
            const options = {
                className: 'docx',
                inWrapper: true,
                ignoreWidth: false,
                ignoreHeight: false,
                ignoreFonts: false,
                breakPages: true,
                ignoreLastRenderedPageBreak: true,
                experimental: false,
                trimXmlDeclaration: true,
                useBase64URL: false,
                renderHeaders: true,
                renderFooters: true,
                renderFootnotes: true,
                renderEndnotes: true,
                renderComments: false,
                debug: false
            };

            // 直接渲染整个文档
            await docx.renderAsync(blobToRender, containerRef.current, undefined, options);
            
            // 验证渲染结果
            if (!containerRef.current.innerHTML.trim()) {
                throw new Error('文档内容为空，可能是不支持的格式');
            }
            
            const contentElements = containerRef.current.querySelectorAll('p, div, table, img');
            
            if (contentElements.length === 0) {
                throw new Error('未检测到有效的文档内容');
            }
            
            setLoading(false);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : '未知错误';
            setError(`无法预览文档: ${errorMessage}`);
            setLoading(false);
        }
    }, [url]);

    useEffect(() => {
        renderWordDocument();
    }, [renderWordDocument]);

    const handleZoomIn = useCallback(() => {
        setScale(prev => Math.min(prev + 0.1, 2.0));
    }, []);

    const handleZoomOut = useCallback(() => {
        setScale(prev => Math.max(prev - 0.1, 0.5));
    }, []);

    const getFileExtension = useCallback((filename: string): string => {
        const ext = filename.split('.').pop()?.toLowerCase() || '';
        return ['doc', 'docx'].includes(ext) ? ext : 'docx';
    }, []);

    const fileExtension = getFileExtension(filename);

    return (
        <div className="fixed inset-0 z-[9999] bg-app flex flex-col" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
            {/* 控制栏 */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-card shadow-sm">
                <div className="flex items-center gap-3">
                    <FileIcon extension={fileExtension} className="w-6 h-6" />
                    <h2 className="text-lg font-semibold text-foreground truncate max-w-xs">
                        {filename}
                    </h2>
                </div>
                
                <div className="flex items-center gap-2">
                    {/* 缩放控制 */}
                    {!error && !loading && (
                        <div className="flex items-center gap-1">
                            <Button variant="outline" size="sm" onClick={handleZoomOut} className="border-border hover:bg-accent hover:border-primary/20">
                                <ZoomOut className="w-4 h-4" />
                            </Button>
                            <span className="text-sm text-muted-foreground min-w-12 text-center">
                                {Math.round(scale * 100)}%
                            </span>
                            <Button variant="outline" size="sm" onClick={handleZoomIn} className="border-border hover:bg-accent hover:border-primary/20">
                                <ZoomIn className="w-4 h-4" />
                            </Button>
                        </div>
                    )}
                    
                    {/* 下载 */}
                    {onDownload && (
                        <Button variant="outline" size="sm" onClick={onDownload} className="border-border hover:bg-accent hover:border-primary/20">
                            <Download className="w-4 h-4" />
                        </Button>
                    )}
                    
                    {/* 关闭 */}
                    <Button variant="outline" size="sm" onClick={onClose} className="border-border hover:bg-accent hover:border-primary/20">
                        <X className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Word文档内容区域 */}
            <div className="flex-1 overflow-auto bg-secondary/20 p-4">
                {loading && (
                    <div className="flex items-center justify-center h-full">
                        <div className="flex flex-col items-center gap-3 bg-card p-8 rounded-lg shadow-lg">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                            <span className="text-muted-foreground font-medium">正在渲染Word文档...</span>
                            <span className="text-sm text-muted-foreground">请稍候，正在处理文档内容</span>
                        </div>
                    </div>
                )}
                
                {error && (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center max-w-md bg-card p-8 rounded-lg shadow-lg">
                            <FileIcon extension={fileExtension} className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-semibold mb-2 text-foreground">文档预览失败</h3>
                            <p className="text-muted-foreground mb-4 text-sm">{error}</p>
                            <div className="flex gap-2 justify-center">
                                {onDownload && (
                                    <Button onClick={onDownload} variant="outline" className="border-border hover:bg-accent">
                                        <Download className="w-4 h-4 mr-2" />
                                        下载文件
                                    </Button>
                                )}
                                <Button onClick={() => renderWordDocument()} variant="default" className="bg-primary hover:bg-primary/90">
                                    重试
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
                
                {!error && (
                    <div className="w-full max-w-5xl mx-auto">
                        <div 
                            className="bg-card shadow-lg rounded-lg overflow-hidden"
                            style={{ transform: `scale(${scale})`, transformOrigin: 'top center' }}
                        >
                            <div 
                                ref={containerRef}
                                className="docx-container p-8 max-w-none
                                    [&_.docx]:text-foreground 
                                    [&_.docx_p]:text-foreground
                                    [&_.docx_p]:mb-3
                                    [&_.docx_h1]:text-foreground
                                    [&_.docx_h1]:text-2xl
                                    [&_.docx_h1]:font-bold
                                    [&_.docx_h1]:mb-4
                                    [&_.docx_h2]:text-foreground
                                    [&_.docx_h2]:text-xl
                                    [&_.docx_h2]:font-semibold
                                    [&_.docx_h2]:mb-3
                                    [&_.docx_h3]:text-foreground
                                    [&_.docx_h3]:text-lg
                                    [&_.docx_h3]:font-medium
                                    [&_.docx_h3]:mb-2
                                    [&_.docx_table]:border-collapse
                                    [&_.docx_table]:border
                                    [&_.docx_table]:border-border
                                    [&_.docx_table_td]:border
                                    [&_.docx_table_td]:border-border
                                    [&_.docx_table_td]:p-2
                                    [&_.docx_table_th]:border
                                    [&_.docx_table_th]:border-border
                                    [&_.docx_table_th]:p-2
                                    [&_.docx_table_th]:bg-secondary
                                    [&_.docx_table_th]:font-semibold
                                    [&_.docx_ul]:list-disc
                                    [&_.docx_ul]:ml-6
                                    [&_.docx_ul]:mb-3
                                    [&_.docx_ol]:list-decimal
                                    [&_.docx_ol]:ml-6
                                    [&_.docx_ol]:mb-3
                                    [&_.docx_li]:mb-1
                                    [&_img]:max-w-full
                                    [&_img]:height-auto
                                    [&_img]:rounded
                                    [&_img]:shadow-sm"
                                style={{
                                    lineHeight: '1.6',
                                    fontSize: '16px',
                                    fontFamily: '"Times New Roman", "SimSun", serif',
                                    minHeight: '200px'
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
});

DocxPreview.displayName = 'DocxPreview';

export default DocxPreview;
