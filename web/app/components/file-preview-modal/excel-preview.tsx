import React, { memo, useState, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut, Download, X } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import FileIcon from '../base/file-icons';
import * as XLSX from 'xlsx';

interface ExcelPreviewProps {
    url?: string;
    file?: File | Blob;
    filename: string;
    onClose: () => void;
    onDownload?: () => void;
}

const ExcelPreview: React.FC<ExcelPreviewProps> = memo(({ 
    url, 
    file, 
    filename, 
    onClose, 
    onDownload 
}) => {
    const [excelData, setExcelData] = useState<Array<{ [key: string]: any }>>([]);
    const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [scale, setScale] = useState<number>(1.0);

    const processExcelFile = useCallback(async (fileData: File | Blob | string) => {
        try {
            setLoading(true);
            setError(null);
            
            let data: ArrayBuffer;
            
            if (typeof fileData === 'string') {
                // URL case
                const response = await fetch(fileData);
                if (!response.ok) throw new Error('文件加载失败');
                data = await response.arrayBuffer();
            } else {
                // File/Blob case
                data = await fileData.arrayBuffer();
            }
            
            const workbook = XLSX.read(data);
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            
            // Convert to JSON
            const jsonData = XLSX.utils.sheet_to_json(worksheet) as Array<{ [key: string]: any }>;
            
            if (jsonData.length > 0 && typeof jsonData[0] === 'object' && jsonData[0] !== null) {
                setExcelHeaders(Object.keys(jsonData[0]));
                setExcelData(jsonData.slice(0, 100)); // Limit to first 100 rows for performance
            }
            
            setLoading(false);
        } catch {
            setError('Excel文件解析失败');
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (file) {
            processExcelFile(file);
        } else if (url) {
            processExcelFile(url);
        }
    }, [file, url, processExcelFile]);

    const handleZoomIn = useCallback(() => {
        setScale(prev => Math.min(prev + 0.1, 2.0));
    }, []);

    const handleZoomOut = useCallback(() => {
        setScale(prev => Math.max(prev - 0.1, 0.5));
    }, []);

    const getFileExtension = useCallback((filename: string): string => {
        const ext = filename.split('.').pop()?.toLowerCase() || '';
        return ['xls', 'xlsx', 'csv'].includes(ext) ? ext : 'xlsx';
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
                    {!error && !loading && excelData.length >= 100 && (
                        <span className="text-sm text-muted-foreground px-2 py-1 bg-secondary rounded">
                            (仅显示前100行)
                        </span>
                    )}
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

            {/* Excel内容区域 */}
            <div className="flex-1 overflow-auto bg-secondary/30 p-4">
                {loading && (
                    <div className="flex items-center justify-center h-full">
                        <div className="flex items-center bg-card p-6 rounded-lg shadow-lg">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            <span className="ml-2 text-muted-foreground">解析Excel文件中...</span>
                        </div>
                    </div>
                )}
                
                {error && (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center bg-card p-8 rounded-lg shadow-lg max-w-md">
                            <FileIcon extension={fileExtension} className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-semibold mb-2 text-foreground">Excel预览失败</h3>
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
                    <div 
                        className="bg-card shadow-lg rounded-lg overflow-hidden max-w-7xl mx-auto"
                        style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}
                    >
                        <div className="overflow-auto max-h-full">
                            <table className="min-w-full border-collapse">
                                <thead className="bg-secondary sticky top-0">
                                    <tr>
                                        {excelHeaders.map((header, index) => (
                                            <th 
                                                key={index} 
                                                className="border border-border p-3 text-left font-semibold text-foreground whitespace-nowrap bg-secondary/80 backdrop-blur-sm"
                                            >
                                                {header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {excelData.map((row, rowIndex) => (
                                        <tr 
                                            key={rowIndex}
                                            className={rowIndex % 2 === 0 ? 'bg-background hover:bg-accent/50' : 'bg-secondary/20 hover:bg-accent/50'}
                                        >
                                            {excelHeaders.map((header, cellIndex) => (
                                                <td 
                                                    key={cellIndex} 
                                                    className="border border-border p-3 text-foreground whitespace-nowrap text-sm"
                                                >
                                                    {row[header] !== undefined ? String(row[header]) : ''}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
});

ExcelPreview.displayName = 'ExcelPreview';

export default ExcelPreview;
