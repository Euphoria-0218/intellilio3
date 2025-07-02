import React, { memo, useState, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut, Download, X, RefreshCw } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import FileIcon from '../base/file-icons';
import { DocumentViewer } from 'react-documents';

interface PptxPreviewProps {
    url: string;
    filename: string;
    onClose: () => void;
    onDownload?: () => void;
}

const PptxPreview: React.FC<PptxPreviewProps> = memo(({ 
    url, 
    filename, 
    onClose, 
    onDownload 
}) => {
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [scale, setScale] = useState<number>(1.0);
    const [viewer, setViewer] = useState<'google' | 'office'>('office');
    const [retryCount, setRetryCount] = useState<number>(0);

    const handleDocumentLoaded = useCallback(() => {
        setLoading(false);
        setError(null);
    }, []);

    // 添加超时检测机制
    useEffect(() => {
        if (loading && !error) {
            const timeout = setTimeout(() => {
                if (loading) {
                    setError('文档加载超时，请重试或切换查看器');
                    setLoading(false);
                }
            }, 15000); // 15秒超时

            return () => clearTimeout(timeout);
        }
    }, [loading, error, viewer, retryCount]);

    const handleRetry = useCallback(() => {
        setLoading(true);
        setError(null);
        setRetryCount(prev => prev + 1);
    }, []);

    const switchViewer = useCallback(() => {
        setViewer(prev => prev === 'google' ? 'office' : 'google');
        setLoading(true);
        setError(null);
        setRetryCount(prev => prev + 1);
    }, []);

    const handleZoomIn = useCallback(() => {
        setScale(prev => Math.min(prev + 0.1, 2.0));
    }, []);

    const handleZoomOut = useCallback(() => {
        setScale(prev => Math.max(prev - 0.1, 0.5));
    }, []);

    // 检查 URL 有效性
    useEffect(() => {
        if (!url || url.length === 0) {
            setError('PowerPoint 文件 URL 无效');
            setLoading(false);
        }
    }, [url]);

    const getFileExtension = useCallback((filename: string): string => {
        const ext = filename.split('.').pop()?.toLowerCase() || '';
        return ['ppt', 'pptx'].includes(ext) ? ext : 'pptx';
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
                    <span className="text-sm text-muted-foreground px-2 py-1 bg-secondary rounded">
                        ({viewer === 'office' ? 'Office 查看器' : 'Google 查看器'})
                    </span>
                </div>
                
                <div className="flex items-center gap-2">
                    {/* 切换查看器 */}
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={switchViewer}
                        title="切换查看器"
                        className="border-border hover:bg-accent hover:border-primary/20"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </Button>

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

            {/* PowerPoint 内容区域 */}
            <div className="flex-1 overflow-hidden bg-secondary/20">
                {loading && (
                    <div className="flex items-center justify-center h-full">
                        <div className="flex flex-col items-center gap-3 bg-card p-8 rounded-lg shadow-lg">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                            <span className="text-muted-foreground font-medium">正在加载 PowerPoint...</span>
                            <span className="text-sm text-muted-foreground">
                                使用 {viewer === 'office' ? 'Office' : 'Google'} 查看器渲染文档
                            </span>
                        </div>
                    </div>
                )}
                
                {error && (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center max-w-md bg-card p-8 rounded-lg shadow-lg">
                            <FileIcon extension={fileExtension} className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-semibold mb-2 text-foreground">PowerPoint 预览失败</h3>
                            <p className="text-muted-foreground mb-4 text-sm">{error}</p>
                            <div className="flex flex-col gap-2 items-center">
                                <div className="flex gap-2">
                                    <Button onClick={handleRetry} variant="default" size="sm" className="bg-primary hover:bg-primary/90">
                                        重试
                                    </Button>
                                    <Button onClick={switchViewer} variant="outline" size="sm" className="border-border hover:bg-accent">
                                        切换到 {viewer === 'office' ? 'Google' : 'Office'} 查看器
                                    </Button>
                                </div>
                                {onDownload && (
                                    <Button onClick={onDownload} variant="outline" size="sm" className="border-border hover:bg-accent">
                                        <Download className="w-4 h-4 mr-2" />
                                        下载文件
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                
                {!error && (
                    <div 
                        className="w-full h-full"
                        style={{ 
                            transform: `scale(${scale})`, 
                            transformOrigin: 'top left',
                            height: `${100 / scale}%`,
                            width: `${100 / scale}%`
                        }}
                    >
                        <DocumentViewer
                            key={`${viewer}-${retryCount}`} // 强制重新渲染
                            url={url}
                            viewer={viewer}
                            queryParams="hl=zh-CN"
                            style={{
                                width: '100%',
                                height: '100%',
                                border: 'none'
                            }}
                            googleCheckContentLoaded={true}
                            googleCheckInterval={3000}
                            googleMaxChecks={5}
                            loaded={handleDocumentLoaded}
                        />
                    </div>
                )}
            </div>
        </div>
    );
});

PptxPreview.displayName = 'PptxPreview';

export default PptxPreview;
