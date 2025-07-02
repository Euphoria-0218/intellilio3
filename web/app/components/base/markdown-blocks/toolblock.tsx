import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Wrench } from 'lucide-react';
import { useIsMobile } from '@/hooks/useDevice';

interface ToolBlockProps {
    children?: React.ReactNode;
    'data-observation'?: string;
    'data-tool'?: string;
    'data-tool-input'?: string;
}

const ToolBlock: React.FC<ToolBlockProps> = ({
    children,
    'data-observation': observation,
    'data-tool': tool,
    'data-tool-input': toolInput
}) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const isMobile = useIsMobile();

    let parsedToolInput: any = {};
    try {
        parsedToolInput = toolInput ? JSON.parse(toolInput) : {};
    } catch {
        parsedToolInput = { raw: toolInput };
    }

    let toolList: string[] = [];

    if (parsedToolInput && typeof parsedToolInput === 'object' && Object.keys(parsedToolInput).length > 0) {
        toolList = Object.keys(parsedToolInput);
    }
    // 否则尝试从tool属性解析
    else if (tool) {
        if (typeof tool === 'string') {
            if (tool === 'true') {
                toolList = ['未知工具'];
            } else {
                toolList = tool.split(';').map(t => t.trim()).filter(Boolean);
            }
        } else {
            toolList = [String(tool)];
        }
    }

    // 获取观察结果的摘要
    const getObservationSummary = () => {
        if (!observation) return '无返回结果';
        const lines = observation.split('\n');
        const firstLine = lines[0]?.trim();
        if (firstLine && firstLine.length > 15) {
            return firstLine.substring(0, 15) + '...';
        }
        return firstLine || '空结果';
    };

    // 渲染工具输入的结构化显示
    const renderToolInput = () => {
        if (Object.keys(parsedToolInput).length === 0) return null;

        return (
            <div className="space-y-2">
                <h4 className={`font-medium text-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>工具输入</h4>
                <div className="space-y-1.5">
                    {Object.entries(parsedToolInput).map(([toolName, params], index) => (
                        <div key={index} className={`bg-muted/20 rounded border border-border ${isMobile ? 'p-1.5' : 'p-2'}`}>
                            <div className={`flex items-center gap-1.5 mb-1 ${isMobile ? 'flex-wrap' : ''}`}>
                                <span 
                                    className={`font-mono px-1.5 py-0.5 bg-muted/50 text-muted-foreground rounded-sm ${isMobile ? 'text-xs' : 'text-xs'}`}
                                >
                                    {toolName}
                                </span>
                            </div>
                            {params && typeof params === 'object' ? (
                                <div className="pl-1.5 space-y-0.5">
                                    {Object.entries(params as Record<string, any>).map(([key, value], paramIndex) => (
                                        <div key={paramIndex} className="text-xs leading-relaxed">
                                            <span className="text-muted-foreground font-medium">{key}:</span>
                                            <span className="ml-1.5 text-foreground">
                                                {typeof value === 'string' ? (
                                                    value.length > 40 ? `"${value.substring(0, 40)}..."` : `"${value}"`
                                                ) : (
                                                    JSON.stringify(value)
                                                )}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className={`text-muted-foreground pl-1.5 whitespace-pre-wrap break-words ${isMobile ? 'text-xs' : 'text-xs'}`}>
                                    {String(params || '无参数')}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    // 渲染观察结果
    const renderObservation = () => {
        if (!observation) return null;
        
        return (
            <div className="space-y-2">
                <h4 className={`font-medium text-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>返回结果</h4>
                <div className={`bg-background rounded-md border border-border ${isMobile ? 'p-2' : 'p-3'}`}>
                    <div className={`text-muted-foreground leading-relaxed whitespace-pre-wrap break-words ${isMobile ? 'text-xs' : 'text-sm'}`}>
                        {observation}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="mb-2 w-full">
            <div className="border border-border bg-card rounded-md overflow-hidden">
                <div
                    onClick={() => setIsExpanded(!isExpanded)}
                    className={`cursor-pointer hover:bg-muted/40 transition-colors flex items-center gap-2 bg-card ${isMobile ? 'px-2 py-1.5' : 'px-3 py-2'}`}
                >
                    {isExpanded ? (
                        <ChevronDown className={`text-muted-foreground transition-transform ${isMobile ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} />
                    ) : (
                        <ChevronRight className={`text-muted-foreground transition-transform ${isMobile ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} />
                    )}
                    <Wrench className={`text-foreground ${isMobile ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} />
                    <span className={`font-medium text-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>工具调用</span>
                    {toolList.length > 0 && (
                        <div className={`flex flex-wrap gap-1 ${isMobile ? 'ml-1' : 'ml-2'}`}>
                            {toolList.map((toolName, index) => (
                                <span
                                    key={index}
                                    className={`font-mono px-1.5 py-0.5 bg-muted/50 text-muted-foreground rounded-sm ${isMobile ? 'text-xs' : 'text-xs'}`}
                                >
                                    {toolName}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {isExpanded && (
                    <div className={`space-y-3 bg-muted/10 ${isMobile ? 'px-2 pb-2' : 'px-3 pb-3'}`}>
                        {/* 工具信息 */}
                        {toolList.length > 0 && (
                            <div className="space-y-2">
                                <h4 className={`font-medium text-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>使用的工具</h4>
                                <div className="flex flex-wrap gap-2">
                                    {toolList.map((toolName, index) => (
                                        <span 
                                            key={index} 
                                            className={`font-mono border border-border rounded-md bg-background text-muted-foreground ${isMobile ? 'text-xs px-1.5 py-0.5' : 'text-xs px-2 py-1'}`}
                                        >
                                            {toolName}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 工具输入 */}
                        {renderToolInput()}

                        {/* 工具返回结果 */}
                        {renderObservation()}

                        {/* 如果有children内容也显示 */}
                        {children && (
                            <div className="space-y-2">
                                <div className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
                                    {children}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* 未展开时的摘要信息 */}
                {!isExpanded && (
                    <div className={`text-muted-foreground bg-muted/20 border-t border-border ${isMobile ? 'px-2 py-1' : 'px-3 py-1.5 text-xs'}`}>
                        <div className="flex justify-between items-center">
                            <span>工具: {toolList.length > 0 ? toolList.join(', ') : '无'}</span>
                            <span>结果: {getObservationSummary()}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ToolBlock;