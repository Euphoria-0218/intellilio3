import React, { memo, useState, useCallback, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ZoomIn, ZoomOut, RotateCw, Download, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import FileIcon from '../base/file-icons';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfPreviewProps {
    url: string;
    filename: string;
    onClose: () => void;
    onDownload?: () => void;
}

const PdfPreview: React.FC<PdfPreviewProps> = memo(({ url, filename, onClose, onDownload }) => {
    const [numPages, setNumPages] = useState<number>(0);
    const [pageNumber, setPageNumber] = useState<number>(1);
    const [scale, setScale] = useState<number>(1.0);
    const [rotation, setRotation] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
        setNumPages(numPages);
        setLoading(false);
        setError(null);
    }, []);

    const onDocumentLoadError = useCallback((error: Error) => {
        setError(`PDF加载失败: ${error.message}`);
        setLoading(false);
    }, []);

    // 添加组件挂载时的检查
    useEffect(() => {
        // 检查URL是否有效
        if (!url || url.length === 0) {
            setError('PDF文件URL无效');
            setLoading(false);
        }
    }, [url]);

    const handleZoomIn = useCallback(() => {
        setScale(prev => Math.min(prev + 0.2, 3.0));
    }, []);

    const handleZoomOut = useCallback(() => {
        setScale(prev => Math.max(prev - 0.2, 0.5));
    }, []);

    const handleRotate = useCallback(() => {
        setRotation(prev => (prev + 90) % 360);
    }, []);

    const handlePrevPage = useCallback(() => {
        setPageNumber(prev => Math.max(prev - 1, 1));
    }, []);

    const handleNextPage = useCallback(() => {
        setPageNumber(prev => Math.min(prev + 1, numPages));
    }, [numPages]);

    const handlePageInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const page = parseInt(e.target.value);
        if (page >= 1 && page <= numPages) {
            setPageNumber(page);
        }
    }, [numPages]);

    return (
        <div className="fixed inset-0 z-[9999] bg-app flex flex-col" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
            {/* 控制栏 */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-card shadow-sm">
                <div className="flex items-center gap-3">
                    <FileIcon extension="pdf" className="w-6 h-6" />
                    <h2 className="text-lg font-semibold text-foreground truncate max-w-xs">
                        {filename}
                    </h2>
                </div>

                <div className="flex items-center gap-2">
                    {/* 页面导航 */}
                    {!error && !loading && (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrevPage}
                                disabled={pageNumber <= 1}
                                className="border-border hover:bg-accent hover:border-primary/20"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </Button>

                            <div className="flex items-center gap-1 text-sm">
                                <input
                                    type="number"
                                    value={pageNumber}
                                    onChange={handlePageInputChange}
                                    className="w-12 px-1 py-1 text-center border border-border rounded text-foreground bg-background focus:border-primary focus:ring-1 focus:ring-primary/20"
                                    min={1}
                                    max={numPages}
                                />
                                <span className="text-muted-foreground">/ {numPages}</span>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleNextPage}
                                disabled={pageNumber >= numPages}
                                className="border-border hover:bg-accent hover:border-primary/20"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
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

                    {/* 旋转 */}
                    {!error && !loading && (
                        <Button variant="outline" size="sm" onClick={handleRotate} className="border-border hover:bg-accent hover:border-primary/20">
                            <RotateCw className="w-4 h-4" />
                        </Button>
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

            {/* PDF内容区域 */}
            <div className="flex-1 overflow-auto bg-secondary/30 flex items-center justify-center p-4">
                {!error && (
                    <div className="bg-card shadow-lg rounded-lg" style={{ transform: `rotate(${rotation}deg)` }}>
                        <Document
                            file={url}
                            onLoadSuccess={onDocumentLoadSuccess}
                            onLoadError={onDocumentLoadError}
                            loading={
                                <div className="p-8 text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                                    <p className="mt-2 text-muted-foreground">加载PDF中...</p>
                                </div>
                            }
                            error={
                                <div className="p-8 text-center">
                                    <h3 className="text-lg font-semibold mb-2 text-foreground">PDF加载出错</h3>
                                    <p className="text-destructive">无法加载PDF文件</p>
                                    {onDownload && (
                                        <Button onClick={onDownload} variant="outline" className="mt-4 border-border hover:bg-accent">
                                            <Download className="w-4 h-4 mr-2" />
                                            下载文件
                                        </Button>
                                    )}
                                </div>
                            }
                            noData={
                                <div className="p-8 text-center">
                                    <p className="text-muted-foreground">无PDF数据</p>
                                </div>
                            }
                        >
                            <Page
                                pageNumber={pageNumber}
                                scale={scale}
                                loading={
                                    <div className="p-4 text-center">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                                        <p className="mt-2 text-sm text-muted-foreground">加载页面中...</p>
                                    </div>
                                }
                                renderTextLayer={true}
                                renderAnnotationLayer={true}
                                error={
                                    <div className="p-4 text-center">
                                        <p className="text-destructive">页面渲染出错</p>
                                    </div>
                                }
                                noData={
                                    <div className="p-4 text-center">
                                        <p className="text-gray-500">无页面数据</p>
                                    </div>
                                }
                            />
                        </Document>
                    </div>
                )}

                {error && (
                    <div className="text-center bg-card p-8 rounded-lg shadow-lg max-w-md">
                        <FileIcon extension="pdf" className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-semibold mb-2 text-foreground">PDF预览失败</h3>
                        <p className="text-muted-foreground mb-4">{error}</p>
                        {onDownload && (
                            <Button onClick={onDownload} variant="outline" className="border-border hover:bg-accent">
                                <Download className="w-4 h-4 mr-2" />
                                下载文件
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
});

PdfPreview.displayName = 'PdfPreview';

export default PdfPreview;
