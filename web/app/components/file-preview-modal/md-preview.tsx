import React, { memo, useState, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut, Download, X, Eye, Code } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import FileIcon from '../base/file-icons';
import Markdown from '../base/markdown/markdown';

interface MdPreviewProps {
    url?: string;
    file?: File | Blob;
    filename: string;
    onClose: () => void;
    onDownload?: () => void;
}

const MdPreview: React.FC<MdPreviewProps> = memo(({ 
    url, 
    file, 
    filename, 
    onClose, 
    onDownload 
}) => {
    const [content, setContent] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [scale, setScale] = useState<number>(1.0);
    const [viewMode, setViewMode] = useState<'preview' | 'source'>('preview');

    const loadMarkdownContent = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            
            let textContent: string;
            
            if (file) {
                textContent = await readFileAsText(file);
            } else if (url) {
                const response = await fetch(url);
                if (!response.ok) throw new Error('文件加载失败');
                textContent = await response.text();
            } else {
                throw new Error('没有可用的文件数据');
            }
            
            setContent(textContent);
            setLoading(false);
        } catch {
            setError('Markdown文件加载失败');
            setLoading(false);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [file, url]);

    const readFileAsText = useCallback((file: File | Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsText(file);
        });
    }, []);

    useEffect(() => {
        loadMarkdownContent();
    }, [loadMarkdownContent]);

    const handleZoomIn = useCallback(() => {
        setScale(prev => Math.min(prev + 0.1, 2.0));
    }, []);

    const handleZoomOut = useCallback(() => {
        setScale(prev => Math.max(prev - 0.1, 0.5));
    }, []);

    const toggleViewMode = useCallback(() => {
        setViewMode(prev => prev === 'preview' ? 'source' : 'preview');
    }, []);

    return (
        <div className="fixed inset-0 z-[9999] bg-app flex flex-col" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
            {/* 控制栏 */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-card shadow-sm">
                <div className="flex items-center gap-3">
                    <FileIcon extension="md" className="w-6 h-6" />
                    <h2 className="text-lg font-semibold text-foreground truncate max-w-xs">
                        {filename}
                    </h2>
                    <span className="text-sm text-muted-foreground px-2 py-1 bg-secondary rounded">
                        markdown
                    </span>
                </div>
                
                <div className="flex items-center gap-2">
                    {/* 视图切换 */}
                    {!error && !loading && (
                        <Button 
                            variant={viewMode === 'preview' ? 'default' : 'outline'} 
                            size="sm" 
                            onClick={toggleViewMode}
                            className={viewMode === 'preview' 
                                ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                                : 'border-border hover:bg-accent hover:border-primary/20'
                            }
                        >
                            {viewMode === 'preview' ? (
                                <>
                                    <Eye className="w-4 h-4 mr-1" />
                                    预览
                                </>
                            ) : (
                                <>
                                    <Code className="w-4 h-4 mr-1" />
                                    源码
                                </>
                            )}
                        </Button>
                    )}
                    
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

            {/* Markdown内容区域 */}
            <div className="flex-1 overflow-auto bg-secondary/30 p-4">
                {loading && (
                    <div className="flex items-center justify-center h-full">
                        <div className="flex items-center bg-card p-6 rounded-lg shadow-lg">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            <span className="ml-2 text-muted-foreground">加载Markdown文件中...</span>
                        </div>
                    </div>
                )}
                
                {error && (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center bg-card p-8 rounded-lg shadow-lg max-w-md">
                            <FileIcon extension="md" className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-semibold mb-2 text-foreground">Markdown预览失败</h3>
                            <p className="text-muted-foreground mb-4">{error}</p>
                            {onDownload && (
                                <Button onClick={onDownload} variant="outline" className="border-border hover:bg-accent">
                                    <Download className="w-4 h-4 mr-2" />
                                    下载文件
                                </Button>
                            )}
                        </div>
                    </div>
                )}
                
                {!error && (
                    <div className="bg-card shadow-lg rounded-lg overflow-hidden mx-auto max-w-4xl">
                        <div 
                            className="overflow-auto h-full"
                            style={{ fontSize: `${scale}em` }}
                        >
                            {viewMode === 'preview' ? (
                                <div className="p-6">
                                    <Markdown value={content} />
                                </div>
                            ) : (
                                <pre className="p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words
                                    text-foreground bg-card border-0 m-0">
                                    <code className="language-markdown">
                                        {content}
                                    </code>
                                </pre>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
});

MdPreview.displayName = 'MdPreview';

export default MdPreview;
