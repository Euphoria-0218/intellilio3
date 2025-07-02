import React, { useState } from 'react';
import { AgentThought } from '@/models/messages';
import { ChevronDown, ChevronRight, Wrench } from 'lucide-react';
import Markdown from '../markdown/markdown';
import { useIsMobile } from '@/hooks/useDevice';

interface AgentThoughtsProps {
    agentThoughts: AgentThought[];
}

// 定义观察结果的最大显示长度
const MAX_OBSERVATION_LENGTH = 500;

const AgentThoughts: React.FC<AgentThoughtsProps> = ({ agentThoughts }) => {

    if (!agentThoughts || agentThoughts.length === 0) return null;

    // 过滤掉没有实际内容的思考
    const validThoughts = agentThoughts.filter(thought => {
        // 确保thought不为null或undefined
        if (!thought) return false;
        
        const hasThought = thought.thought && thought.thought.trim();
        const hasToolContent = thought.tool || thought.observation || 
                            (thought.tool_input && thought.tool_input.trim());
        return hasThought || hasToolContent;
    });

    if (validThoughts.length === 0) return null;

    return (
        <div className="mb-2 w-full">
                {validThoughts.map((thought, idx) => (
                <AgentThoughtBlock key={thought.id || idx} thought={thought} />
            ))}
        </div>
    );
};

const AgentThoughtBlock: React.FC<{ thought: AgentThought }> = ({ thought }) => {
    const [open, setOpen] = useState(false);
    // 工具折叠状态，默认收起
    const [toolExpanded, setToolExpanded] = useState(false);
    // 观察结果展开状态，默认收起
    const [observationExpanded, setObservationExpanded] = useState(false);
    
    // 检测设备类型
    const isMobile = useIsMobile();

    // 工具列表
    let toolList: string[] = [];
    if (thought.tool) {
        toolList = thought.tool.split(';').map(t => t.trim()).filter(Boolean);
    }

    // 工具输入
    let parsedToolInput: any = {};
    try {
        parsedToolInput = thought.tool_input ? JSON.parse(thought.tool_input) : {};
    } catch {
        parsedToolInput = { raw: thought.tool_input };
    }

    // 检查是否有工具调用相关内容
    const hasToolContent = toolList.length > 0 || 
                          thought.observation || 
                          (parsedToolInput && Object.keys(parsedToolInput).length > 0);
    
    // 检查是否有思考内容
    const hasThought = thought.thought && thought.thought.trim();
    
    // 检查观察结果是否过长
    const isObservationTooLong = thought.observation && thought.observation.length > MAX_OBSERVATION_LENGTH;
    
    // 渲染观察结果的函数
    const renderObservation = () => {
        if (!thought.observation) return null;
        
        const shouldTruncate = isObservationTooLong && !observationExpanded;
        const displayText = shouldTruncate 
            ? thought.observation.substring(0, MAX_OBSERVATION_LENGTH) + '...'
            : thought.observation;
        
        return (
            <div className="space-y-2">
                <div className={`flex items-center justify-between ${isMobile ? 'flex-wrap gap-1' : ''}`}>
                    <h4 className={`font-medium text-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>返回结果</h4>
                    {isObservationTooLong && (
                        <button
                            onClick={() => setObservationExpanded(!observationExpanded)}
                            className={`text-blue-600 hover:text-blue-800 underline ${isMobile ? 'text-xs' : 'text-xs'}`}
                        >
                            {observationExpanded ? '收起' : '展开全部'}
                        </button>
                    )}
                </div>
                <div className={`bg-background rounded-md border border-border ${isMobile ? 'p-2' : 'p-3'}`}>
                    {(() => {
                        // 尝试解析 observation 中的 JSON 数据
                        try {
                            const parsed = JSON.parse(displayText);
                            if (parsed && typeof parsed === 'object') {
                                return (
                                    <div className="space-y-2">
                                        <div className={`flex items-center gap-2 mb-2 ${isMobile ? 'flex-wrap' : ''}`}>
                                            <span className="text-xs text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                                                JSON结果
                                            </span>
                                            {shouldTruncate && (
                                                <span className="text-xs text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                                                    已省略
                                                </span>
                                            )}
                                        </div>
                                        {Object.entries(parsed).map(([key, value], index) => (
                                            <div key={index} className="border-l-2 border-blue-200 pl-3">
                                                <div className="text-xs font-medium text-muted-foreground mb-1">
                                                    {key}:
                                                </div>
                                                <div className={`text-foreground bg-muted/30 rounded ${isMobile ? 'text-xs p-1.5' : 'text-sm p-2'}`}>
                                                    {typeof value === 'string' ? (
                                                        <Markdown value={value} />
                                                    ) : (
                                                        <pre className={`whitespace-pre-wrap break-words ${isMobile ? 'text-xs' : 'text-xs'}`}>
                                                            {JSON.stringify(value, null, 2)}
                                                        </pre>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            }
                        } catch {
                            // 不是 JSON，按普通文本显示
                        }
                        
                        // 普通文本显示 - 使用 Markdown 渲染
                        return (
                            <div className="relative">
                                {shouldTruncate && (
                                    <div className="absolute top-0 right-0 text-xs text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded mb-1">
                                        已省略
                                    </div>
                                )}
                                <div className={`text-muted-foreground leading-relaxed ${isMobile ? 'text-xs' : 'text-sm'}`}>
                                    <Markdown value={displayText} />
                                </div>
                            </div>
                        );
                    })()}
                </div>
            </div>
        );
    };
    
    // 工具输入结构化显示函数
    const renderToolInputFunc = () => {
        if (!parsedToolInput || Object.keys(parsedToolInput).length === 0) return null;
        
        return (
            <div className="space-y-2">
                <h4 className={`font-medium text-foreground ${isMobile ? 'text-xs' : 'text-xs'}`}>工具输入</h4>
                <div className="space-y-1.5">
                    {Object.entries(parsedToolInput).map(([toolName, params], index) => {
                        // 处理工具返回的结果数据
                        let displayContent = params;
                        let isJsonResult = false;
                        
                        // 检查是否是 JSON 格式的工具结果
                        if (typeof params === 'string') {
                            try {
                                const parsed = JSON.parse(params);
                                if (parsed && typeof parsed === 'object') {
                                    displayContent = parsed;
                                    isJsonResult = true;
                                }
                            } catch {
                                // 不是 JSON，保持原样
                            }
                        }

                        return (
                            <div key={index} className={`bg-muted/20 rounded border border-border ${isMobile ? 'p-1.5' : 'p-2'}`}>
                                <div className={`flex items-center gap-1.5 mb-1 ${isMobile ? 'flex-wrap' : ''}`}>
                                    <span 
                                        className={`font-mono px-1.5 py-0.5 bg-muted/50 text-muted-foreground rounded-sm ${isMobile ? 'text-xs' : 'text-xs'}`}
                                    >
                                        {toolName}
                                    </span>
                                    {isJsonResult && (
                                        <span className="text-xs text-blue-600 bg-blue-50 px-1 py-0.5 rounded">
                                            JSON结果
                                        </span>
                                    )}
                                </div>
                                
                                {isJsonResult && typeof displayContent === 'object' ? (
                                    <div className="pl-1.5 space-y-1">
                                        {Object.entries(displayContent as Record<string, any>).map(([key, value], paramIndex) => (
                                            <div key={paramIndex} className="text-xs">
                                                <div className="text-muted-foreground font-medium mb-0.5">{key}:</div>
                                                <div className={`ml-2 p-1.5 bg-background rounded border text-foreground whitespace-pre-wrap break-words ${isMobile ? 'text-xs' : ''}`}>
                                                    {typeof value === 'string' ? value : JSON.stringify(value, null, 2)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : 
                                typeof displayContent === 'object' && displayContent !== null ? (
                                    <div className="pl-1.5 space-y-0.5">
                                        {Object.entries(displayContent as Record<string, any>).map(([key, value], paramIndex) => (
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
                                        {String(displayContent || '无参数')}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };
    
    // 如果没有思考内容，只显示工具调用部分
    if (!hasThought && hasToolContent) {
        return (
            <div className="mb-2 w-full">
                <div className="border border-border bg-card rounded-md overflow-hidden">
                    <div
                        onClick={() => setToolExpanded(!toolExpanded)}
                        className={`cursor-pointer hover:bg-muted/40 transition-colors flex items-center gap-2 bg-card ${isMobile ? 'px-2 py-1.5' : 'px-3 py-2'}`}
                    >
                        {toolExpanded ? (
                            <ChevronDown className={`text-muted-foreground transition-transform ${isMobile ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} />
                        ) : (
                            <ChevronRight className={`text-muted-foreground transition-transform ${isMobile ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} />
                        )}
                        <Wrench className={`text-foreground ${isMobile ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} />
                        <span className={`font-medium text-foreground ${isMobile ? 'hidden' : 'text-sm'}`}>工具调用</span>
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
                    
                    {toolExpanded && (
                        <div className={`space-y-3 bg-muted/10 ${isMobile ? 'px-2 py-1.5' : 'px-3 py-2'}`}>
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
                            {renderToolInputFunc()}
                            
                            {/* 工具返回结果 */}
                            {renderObservation()}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <details open={open} className="group my-2 border border-border bg-card rounded-md">
            <summary
                className={`text-muted-foreground font-bold list-none flex items-center cursor-pointer select-none whitespace-nowrap ${isMobile ? 'px-2 py-1.5' : 'px-3 py-2'}`}
                onClick={e => { e.preventDefault(); setOpen(o => !o); }}
            >
                <span className="shrink-0 flex items-center">
                    <ChevronRight
                        className={`mr-2 transition-transform duration-500 group-open:rotate-90 ${isMobile ? 'w-3 h-3' : 'w-3 h-3'}`}
                    />
                    <span className={`flex items-center ${isMobile ? 'text-xs' : 'text-sm'}`}>
                        思考
                        <span className={`ml-2 text-muted-foreground ${isMobile ? 'text-xs' : 'text-xs'}`}>第{thought.position}轮</span>
                    </span>
                </span>
            </summary>
            
            <div className={`space-y-2 ${isMobile ? 'px-2 pb-1.5 pt-1' : 'px-3 pb-2 pt-1'}`}>
                {thought.thought && thought.thought.trim() && (
                    <div className="rounded-md overflow-hidden">
                        <div className={`${isMobile ? 'px-2 py-1' : 'px-3 py-1'}`}>
                            <Markdown value={thought.thought} />
                        </div>
                    </div>
                )}
                
                {hasToolContent && (
                    <div className="border border-border bg-card rounded-md overflow-hidden">
                        <div
                            onClick={() => setToolExpanded(!toolExpanded)}
                            className={`cursor-pointer hover:bg-muted/40 transition-colors flex items-center gap-2 bg-card ${isMobile ? 'px-2 py-1.5' : 'px-3 py-2'}`}
                        >
                            {toolExpanded ? (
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
                        
                        {toolExpanded && (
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
                            {renderToolInputFunc()}
                                
                                {/* 工具返回结果 */}
                                {renderObservation()}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </details>
    );
};

export default AgentThoughts;
