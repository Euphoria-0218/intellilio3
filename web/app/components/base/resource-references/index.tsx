import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/app/components/ui/popover';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/app/components/ui/sheet';
import { Badge } from '@/app/components/ui/badge';
import FileIcon from '../file-icons';
import { RetrieverResource } from '@/models/messages';
import { useIsMobile } from '@/hooks/useDevice';
import Markdown from '../markdown/markdown';

interface ResourceItem {
    content: string;
    score?: number;
}

interface ResourceReferencesProps {
    resources: RetrieverResource[];
}

const ResourceReferences: React.FC<ResourceReferencesProps> = ({ resources }) => {
    const isMobile = useIsMobile();
    const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
    const [selectedItems, setSelectedItems] = useState<ResourceItem[]>([]);

    // 安全检查：确保 resources 是数组
    if (!resources || !Array.isArray(resources) || resources.length === 0) {
        return null;
    }

    // Group resources by document_name
    const groupedResources = resources.reduce((acc: Record<string, ResourceItem[]>, resource) => {
        // 确保 resource 对象存在且有必要的属性
        if (!resource || !resource.document_name || !resource.content) {
            return acc;
        }
        
        if (!acc[resource.document_name]) {
            acc[resource.document_name] = [];
        }
        acc[resource.document_name].push({
            content: resource.content,
            score: resource.score
        });
        return acc;
    }, {} as Record<string, ResourceItem[]>);

    // 处理移动端点击事件
    const handleMobileResourceClick = (document_name: string, items: ResourceItem[]) => {
        setSelectedDocument(document_name);
        setSelectedItems(items);
    };

    return (
        <>
            <div className={`flex flex-wrap gap-1 ${isMobile ? 'gap-2' : ''}`}>
                {Object.entries(groupedResources).map(([document_name, items]) => 
                    isMobile ? (
                        // 移动端使用可点击的按钮
                        <div 
                            key={document_name}
                            className='cursor-pointer flex items-center gap-1 px-2 py-1.5 bg-accent/50 hover:bg-accent text-accent-foreground rounded-md transition-colors border border-border/50 min-h-[36px] active:scale-95 active:bg-accent'
                            onClick={() => handleMobileResourceClick(document_name, items)}
                        >
                            <FileIcon
                                extension={document_name.split('.').pop() || ''}
                                className='size-4 flex-shrink-0'
                            />
                            <span className='text-sm text-foreground break-all'>
                                {document_name}
                                {items.length > 1 && (
                                    <span className='ml-1 text-xs text-muted-foreground'>
                                        ({items.length}个片段)
                                    </span>
                                )}
                            </span>
                        </div>
                    ) : (
                        // 桌面端保持原有的Popover逻辑
                        <Popover key={document_name}>
                            <PopoverTrigger asChild>
                                <div className='cursor-pointer flex items-center gap-1 px-2 py-1.5 bg-accent/50 hover:bg-accent text-accent-foreground rounded-md transition-colors border border-border/50'>
                                    <FileIcon
                                        extension={document_name.split('.').pop() || ''}
                                        className='size-4'
                                    />
                                    <span className='text-sm text-foreground'>
                                        {document_name}
                                        {items.length > 1 && (
                                            <span className='ml-1 text-xs text-muted-foreground'>
                                                ({items.length}个片段)
                                            </span>
                                        )}
                                    </span>
                                </div>
                            </PopoverTrigger>
                            <PopoverContent className='w-120 max-h-160 overflow-hidden p-0'>
                                <div className='p-2 border-b border-border bg-muted/2AAAAA0'>
                                    <div className='font-medium text-foreground text-sm'>
                                        参考内容 - {document_name}
                                    </div>
                                </div>
                                <div className='max-h-100 overflow-auto scrollbar-thin p-3'>
                                    <div className='space-y-4'>
                                        {items.map((item, index) => (
                                            <div key={index} className='border-b border-border/50 pb-3 last:border-b-0 last:pb-0'>
                                                <div className='flex justify-between items-start mb-2'>
                                                    <span className='text-sm font-medium text-muted-foreground'>
                                                        片段 {index + 1}
                                                    </span>
                                                    {item.score !== undefined && (
                                                        <Badge variant="secondary" className='text-xs'>
                                                            相关性: {item.score.toFixed(2)}
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className='text-sm text-foreground whitespace-pre-wrap break-words leading-relaxed'>
                                                    <Markdown
                                                        value={item.content}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
                    )
                )}
            </div>
            
            {/* 移动端使用 Sheet */}
            {isMobile && (
                <Sheet 
                    open={!!selectedDocument} 
                    onOpenChange={(open) => !open && setSelectedDocument(null)}
                >
                    <SheetContent side="bottom" className="rounded-t-2xl max-h-[85vh] p-0 gap-2">
                        {selectedDocument && (
                            <>
                                <SheetHeader className="px-4 flex-shrink-0 py-2">
                                    <SheetTitle className="text-md">
                                        参考内容 <br/> {selectedDocument}
                                    </SheetTitle>
                                </SheetHeader>
                                <div className="flex-1 overflow-hidden">
                                    <div className='max-h-[60vh] overflow-auto p-4'>
                                        <div className='space-y-6'>
                                            {selectedItems.map((item, index) => (
                                                <div key={index} className='border-b border-border/50 pb-4 last:border-b-0 last:pb-0'>
                                                    <div className='flex justify-between items-start mb-3'>
                                                        <span className='font-medium text-muted-foreground text-base'>
                                                            片段 {index + 1}
                                                        </span>
                                                        {item.score !== undefined && (
                                                            <Badge variant="secondary" className='text-sm px-2 py-1'>
                                                                相关性: {item.score.toFixed(2)}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div className='text-foreground whitespace-pre-wrap break-words leading-7 text-base'>
                                                        <Markdown
                                                            value={item.content}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </SheetContent>
                </Sheet>
            )}
        </>
    );
};

export default ResourceReferences;