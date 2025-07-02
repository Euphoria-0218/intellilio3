import React, { memo, useState, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut, Download, X } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import FileIcon from '../base/file-icons';

interface TextPreviewProps {
    url?: string;
    file?: File | Blob;
    filename: string;
    onClose: () => void;
    onDownload?: () => void;
}

const TextPreview: React.FC<TextPreviewProps> = memo(({ 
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

    const loadTextContent = useCallback(async () => {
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
            setError('文本文件加载失败');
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
        loadTextContent();
    }, [loadTextContent]);

    const handleZoomIn = useCallback(() => {
        setScale(prev => Math.min(prev + 0.1, 2.0));
    }, []);

    const handleZoomOut = useCallback(() => {
        setScale(prev => Math.max(prev - 0.1, 0.5));
    }, []);

    // 检测文件类型以应用语法高亮
    const getFileType = useCallback((filename: string): string => {
        const ext = filename.split('.').pop()?.toLowerCase() || '';
        const typeMap: { [key: string]: string } = {
            'js': 'javascript',
            'jsx': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'py': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'c',
            'css': 'css',
            'html': 'html',
            'xml': 'xml',
            'json': 'json',
            'yaml': 'yaml',
            'yml': 'yaml',
            'md': 'markdown',
            'sql': 'sql',
        };
        return typeMap[ext] || 'text';
    }, []);

    const getFileExtension = useCallback((filename: string): string => {
        return filename.split('.').pop()?.toLowerCase() || 'txt';
    }, []);

    const fileType = getFileType(filename);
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
                        {fileType}
                    </span>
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

            {/* 文本内容区域 */}
            <div className="flex-1 overflow-auto bg-secondary/30 p-4">
                {loading && (
                    <div className="flex items-center justify-center h-full">
                        <div className="flex items-center bg-card p-6 rounded-lg shadow-lg">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            <span className="ml-2 text-muted-foreground">加载文本文件中...</span>
                        </div>
                    </div>
                )}
                
                {error && (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center bg-card p-8 rounded-lg shadow-lg max-w-md">
                            <FileIcon extension={fileExtension} className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-semibold mb-2 text-foreground">文本文件预览失败</h3>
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
                
                {!loading && !error && (
                    <div className="bg-card shadow-lg rounded-lg overflow-hidden max-w-5xl mx-auto">
                        <div 
                            className="overflow-auto h-full"
                            style={{ fontSize: `${scale}em` }}
                        >
                            <pre className="p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words
                                text-foreground bg-card border-0 m-0">
                                <code className="language-${fileType}">
                                    {content}
                                </code>
                            </pre>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
});

TextPreview.displayName = 'TextPreview';

export default TextPreview;
