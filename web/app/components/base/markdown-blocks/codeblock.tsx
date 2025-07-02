import { memo, useMemo, useRef, useState } from "react";
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import SyntaxHighlighter from "react-syntax-highlighter";
import SVGRenderer from "../svgrenderer";
import MermaidChart from "../mermaid-block";
import CopyButton from "../copy-button";
import EChartsComponent from "../echarts-block";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../ui/tooltip";
import { Download, Play, ChevronDown, ChevronRight } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from "../../ui/tabs";
import HtmlRunner, { HtmlRunnerRef } from "../html-block";
import { debounce } from "lodash-es";
import { downloadHtml } from "./htmldown";
import { ErrorBoundary } from "../error-boundary";
import { useAuth } from "@/context/user";
import './codeblock.css'
import dynamic from 'next/dynamic';
import MindmapChart from "../mindmap-block";

// 动态导入地图组件，禁用 SSR
const MapContainer = dynamic(() => import("../map-block"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-gray-100 rounded min-h-96">
      <div className="text-gray-500">正在加载地图...</div>
    </div>
  )
});

// 映射语言名称
const capitalizationLanguageNameMap: Record<string, string> = {
  sql: 'SQL',
  javascript: 'JavaScript',
  java: 'Java',
  typescript: 'TypeScript',
  vbscript: 'VBScript',
  css: 'CSS',
  html: 'HTML',
  xml: 'XML',
  php: 'PHP',
  python: 'Python',
  yaml: 'Yaml',
  mermaid: 'Mermaid',
  markdown: 'MarkDown',
  makefile: 'MakeFile',
  echarts: 'ECharts',
  shell: 'Shell',
  powershell: 'PowerShell',
  json: 'JSON',
  latex: 'Latex',
  svg: 'SVG',
  map: '地图',
};

const getCodeStyleOptions = (codeStyle: string) => {
  if (codeStyle === 'light') return oneLight;
  if (codeStyle === 'dark') return oneDark;
  return oneLight;
}

// 获取正确的语言名称
const getCorrectCapitalizationLanguageName = (language: string) => {
  if (!language) return 'Plain';
  return capitalizationLanguageNameMap[language] || language.charAt(0).toUpperCase() + language.substring(1);
};

// CodeBlock 组件
const CodeBlock: any = memo(({ inline, className, children, ...props }: any) => {
  const { codeDisplayStyle } = useAuth()
  const [isSVG, setIsSVG] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // 匹配语言
  const match = /language-(\w+)/.exec(className || '');
  const language = match?.[1].toLowerCase();
  const languageShowName = getCorrectCapitalizationLanguageName(language || '');

  // 处理html代码
  const content = String(children).replace(/\n$/, '');
  const [isInputStable, setIsInputStable] = useState(false);
  const htmlRunnerRef = useRef<HtmlRunnerRef>(null);
  
  // 使用debounce函数直接初始化
  const debouncedCheckStable = useMemo(() => debounce(() => {
    setIsInputStable(true);
  }, 1000), []);

  // 在HTML语言时立即设置代码并启动防抖
  if (language === 'html' && !isInputStable) {
    debouncedCheckStable();
  }

  // 解析 ECharts 和 Map 数据
  const JsonData = useMemo(() => {
    if (language === 'echarts' || language === 'echart') {
      try {
        return JSON.parse(content);
      } catch { 
        return JSON.parse('{"title":{"text":"解析图表错误，无法解析json格式"}}');
      }
    } else if (language === 'map') {
      try {
        JSON.parse(content); 
        return content; 
      } catch { 
        return '{"markers":[],"polylines":[]}'; 
      }
    }
    return JSON.parse('{"title":{"text":"解析图表错误，无法解析json格式"}}');
  }, [language, content]);

  // 获取当前样式
  const currentStyle = getCodeStyleOptions(codeDisplayStyle || 'default');

  // 渲染代码内容
  const renderCodeContent = useMemo(() => {
    if (language === 'mermaid' && isSVG) {
      return <MermaidChart PrimitiveCode={content} />;
    } else if ( (language === 'mindmap' || language === 'markmap') && isSVG) {
      return (
        <div style={{ minHeight: '55vh', maxWidth: '100%' }}>
          <ErrorBoundary>
            <MindmapChart PrimitiveCode={content} />
          </ErrorBoundary>
        </div>
      );
    }
    else if (language === 'echarts' || language === 'echart') {
      return (
        <div style={{ minHeight: '45vh', maxWidth: '100%' }}>
          <ErrorBoundary>
            <EChartsComponent option={JsonData} />
          </ErrorBoundary>
        </div>
      );
    } else if (language === 'map') {
      return (
        <div style={{ minHeight: '45vh', maxWidth: '100%' }}>
          <ErrorBoundary>
            <MapContainer dataJson={JsonData}/>
          </ErrorBoundary>
        </div>
      );
    }
    else if (language === 'svg' && isSVG) {
      return (
        <ErrorBoundary>
          <SVGRenderer content={content} />
        </ErrorBoundary>
      );
    } else {
      return (
        <SyntaxHighlighter
          {...props}
          style={currentStyle}
          customStyle={{
            padding: "4px 2px 2px 8px",
            margin: 0,
            fontSize: '14px', 
            fontFamily: `
            "Helvetica", 
            "Tahoma", 
            "Arial", 
            "PingFang SC", 
            "Hiragino Sans GB", 
            "Heiti SC", 
            "Microsoft YaHei", 
            "WenQuanYi Micro Hei",
            monospace
          `,
            borderRadius: '0', 
            borderBottomLeftRadius: '8px',
            borderBottomRightRadius: '8px',
            width: '100%',
          }}
          language={match?.[1]}
          showLineNumbers
          PreTag="div"
        >
          {content}
        </SyntaxHighlighter>
      );
    }
  }, [language, match, props, content, JsonData, isSVG, currentStyle]);

  const handleRunCode = () => {
    if (isInputStable && htmlRunnerRef.current) {
      htmlRunnerRef.current.open(content);
      htmlRunnerRef.current.runCode(content);
    }
  };

  // 切换折叠状态
  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  // 渲染折叠按钮
  const renderCollapseButton = () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button 
          onClick={toggleCollapse}
          className="size-6 hover:bg-accent rounded-sm flex items-center justify-center text-secondary-foreground"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4 text-muted-foreground hover:text-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground hover:text-foreground" />}
        </button>
      </TooltipTrigger>
      <TooltipContent>
        {isCollapsed ? '展开' : '折叠'}
      </TooltipContent>
    </Tooltip>
  );

  // 渲染内联或普通代码块
  if (inline) {
    return <code {...props} className={className}>{children}</code>;
  }

  // 优化无标记名代码块的显示
  if (!match && content.includes('\n')) {
    return (
      <div className="relative overflow-hidden bg-secondary border border-border rounded-lg">
        <div className="flex rounded-t-lg justify-between h-9 items-center p-1 pl-3 bg-secondary text-secondary-foreground border-b border-border">
          <div className="font-bold text-sm">代码</div>
          <div className="flex items-center gap-1 mr-2">
            {renderCollapseButton()}
            <CopyButton content={content} />
          </div>
        </div>
        {!isCollapsed && (
          <div style={{
            padding: "8px 12px",
            backgroundColor: (currentStyle as any)?.backgroundColor || 'var(--secondary)',
            color: (currentStyle as any)?.color || 'var(--secondary-foreground)',
            fontFamily: `"Consolas", "Monaco", "Courier New", monospace`,
            fontSize: '14px',
            lineHeight: '1.5',
            whiteSpace: 'pre-wrap',
            borderBottomLeftRadius: '8px',
            borderBottomRightRadius: '8px',
          }}>
            {content}
          </div>
        )}
      </div>
    );
  } else if (!match) {
    return (
      <code {...props} className={className}>{children}</code>
    );
  }

  if ((['mermaid', 'svg','mindmap','markmap'] as string[]).includes(language!)) {
    return (
      <div className="relative rounded-t-lg border-border">
        <div className="flex justify-between h-11 items-center p-1 bg-secondary text-secondary-foreground border-b border-border">
          <div className="p-0">
            <Tabs value={isSVG ? '图片' : '代码'} onValueChange={(value) => setIsSVG(value === '图片')}>
              <TabsList>
                <TabsTrigger value="图片">图片</TabsTrigger>
                <TabsTrigger value="代码">代码</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex-1"></div>
          {!isSVG && (
            <div className="flex items-center mr-2">
              {renderCollapseButton()}
              <CopyButton content={content} />
            </div>
          )}
          <div className="flex items-centergap-1"></div>
        </div>
        {(!isCollapsed || isSVG) && renderCodeContent}
      </div>
    );
  }

  if ((['echarts', 'echart'] as string[]).includes(language!)) {
    return (
      <div className="relative" >
        {renderCodeContent}
      </div>
    );
  }

  if ((['map'] as string[]).includes(language!)) {
    return (
      <div className="relative border-border">
        {renderCodeContent}
      </div>
    );
  }


  if ((['html'] as string[]).includes(language!)) {
    return (
      <div className="relative overflow-hidden rounded-t-lg bg-secondary border border-border">
        <div className="flex justify-between h-9 items-center p-1 pl-3 bg-secondary text-secondary-foreground border-b border-border">
          <div className="font-bold text-lg">{languageShowName}</div>
          <div className="flex items-center gap-1 mr-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  onClick={handleRunCode} 
                  disabled={!isInputStable || !content.trim()} 
                  className="size-6 hover:bg-accent rounded-sm flex items-center justify-center text-secondary-foreground"
                >
                  <Play className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>预览</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => downloadHtml(content)} 
                  disabled={!isInputStable || !content.trim()} 
                  className="size-6 hover:bg-accent rounded-sm flex items-center justify-center text-secondary-foreground"
                >
                  <Download className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>下载</TooltipContent>
            </Tooltip>
            {renderCollapseButton()}
            <CopyButton content={content} />
          </div>
        </div>
        {!isCollapsed && renderCodeContent}
        <div className="hidden">
          <HtmlRunner ref={htmlRunnerRef} loading={!isInputStable} />
        </div>
      </div>
    );
  }

  return (
  <div className="relative overflow-hidden rounded-t-lg bg-secondary border border-border">
          <div className="flex justify-between h-9 items-center p-1 pl-3 bg-secondary text-secondary-foreground border-b border-border">
        <div className="font-bold text-lg">{languageShowName}</div>
        <div className="flex items-center gap-1 mr-2">
          {renderCollapseButton()}
          <CopyButton content={content} />
        </div>
      </div>
      {!isCollapsed && renderCodeContent}
    </div>
  );
});

CodeBlock.displayName = 'CodeBlock';

export default CodeBlock;