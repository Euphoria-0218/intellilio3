import React, { useMemo, Suspense } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import remarkMath from 'remark-math';
import remarkBreaks from 'remark-breaks';
import rehypeKatex from 'rehype-katex';
import 'highlight.js/styles/atom-one-dark.css';
import 'katex/dist/katex.min.css';
import './markdown.scss';
import { ImageGallery } from '../image-gallery';
import { MultiImageGrid } from '../multi-image-grid';
import rehypeUnwrapImages from 'rehype-unwrap-images'
import CodeBlock from '../markdown-blocks/codeblock';
import ThinkBlock from '../markdown-blocks/thinkblock';
import ToolBlock from '../markdown-blocks/toolblock';
import ImageView from '../image-view';


export interface MarkdownProps {
  value: string;
}



const preprocessLaTeX = (content: string) => {
  return content.replace(/\\\[[\s\S]*?\\\]/g, (match,) => {
    const equation = match.slice(2, -2)
    return `$$${equation}$$`
  })
    .replace(/\\\([\s\S]*?\\\)/g, (match,) => {
      const equation = match.slice(2, -2)
      return `$$${equation}$$`
    })
    .replace(/(^|[^\\])\$[\s\S]*?\$/g, (match, prefix,) => {
      const equation = match.slice(prefix.length + 1, -1)
      return `${prefix}$${equation}$`
    })

 }

// 处理 think 标签
const preprocessThinkTag = (content: string) => {
  if (content.includes('<think>\n'))  content = content.replace('<think>\n', '<details data-think=true>\n')
  if (content.includes('\n</think>')) content = content.replace('\n</think>', '\n[ENDTHINKFLAG]</details>')
  if (content.includes('<think>')) content = content.replace('<think>', '')
  if (content.includes('</think>')) content = content.replace('</think>', '')
  return content
}

// 处理 tool 标签
const preprocessToolTag = (content: string) => {
  // 匹配 <tool> 标签及其属性
  const toolRegex = /<tool([^>]*)>([\s\S]*?)<\/tool>/g;
  
  return content.replace(toolRegex, (match, attributes, children) => {
    // 解析属性
    const attrs = attributes || '';
    
    // 构建新的 div 标签
    return `<div data-tool="true"${attrs}>${children}</div>`;
  });
}


// 优化的预处理函数
const preprocessContent = (content: string) => {
  if (typeof content !== 'string') return content;
  return preprocessLaTeX(preprocessThinkTag(preprocessToolTag(content)));
};

// 优化的链接组件
const Link = React.memo(({ node, ...props }: any) => (
  <a 
    {...props} 
    target="_blank" 
    rel="noopener noreferrer"
    className="underline decoration-dashed !decoration-primary-700 cursor-pointer"
  >
    {node.children[0]?.value || 'Download'}
  </a>
));

Link.displayName = 'Link';

// 新增：自定义按钮组件
const Button = React.memo(({ node, ...props }: any) => {
  const href = props.href || props['data-href'];
  const variant = props['data-variant'] || 'primary';
  const size = props['data-size'] || 'md';
  const text = node?.children?.[0]?.value || props.children || '按钮';
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (href) {
      window.open(href, '_blank', 'noopener,noreferrer');
    }
  };

  const getButtonClasses = () => {
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer';
    
    const variants = {
      primary: 'bg-blue-500 hover:bg-blue-400 text-white focus:ring-blue-300',
      secondary: 'bg-gray-500 hover:bg-gray-400 text-white focus:ring-gray-300',
      outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white focus:ring-blue-500'
    };
    
    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg'
    };
    
    return `${baseClasses} ${variants[variant as keyof typeof variants] || variants.primary} ${sizes[size as keyof typeof sizes] || sizes.md}`;
  };

  return (
    <button
      onClick={handleClick}
      className={getButtonClasses()}
      type="button"
    >
      {text}
    </button>
  );
});

Button.displayName = 'Button';

// 优化的 pre 组件，修复 children 属性为可选
const Pre = React.memo(({ children }: { children?: React.ReactNode }) => (
  <pre className="not-prose overflow-auto scrollbar-none">{children}</pre>
));

Pre.displayName = 'Pre';


const Img = React.memo(({ src }: any) => {
  return <ImageView src={src}  maxHeight={'50vh'}/>
});
Img.displayName = 'Img';

// 新增：自定义多图片组件
const MultiImg = React.memo(({ ...props }: any) => {
  const srcs = props['data-srcs'] ? props['data-srcs'].split(',') : [];
  
  if (srcs.length >= 2) {
    return <MultiImageGrid srcs={srcs} />;
  }
  
  return null;
});

MultiImg.displayName = 'MultiImg';

// 新增：自定义音视频组件
const VideoPlayer = React.memo(({ src, poster, ...props }: any) => {
  return (
    <div className="my-2 rounded-lg overflow-hidden">
      <video
        src={src}
        poster={poster}
        controls
        className="w-full h-auto"
        style={{
          outline: 'none'
        }}
        {...props}
      >
        您的浏览器不支持视频播放。
      </video>
    </div>
  );
});

VideoPlayer.displayName = 'VideoPlayer';

const AudioPlayer = React.memo(({ src, ...props }: any) => {
  return (
    <div className="my-2 rounded-md overflow-hidden">
          <audio
            src={src}
            controls
            className="w-full h-12"
            style={{
              filter: 'sepia(0%) saturate(0%) brightness(95%) contrast(105%)',
              outline: 'none'
            }}
            {...props}
          >
            您的浏览器不支持音频播放。
          </audio>
    </div>
  );
});

AudioPlayer.displayName = 'AudioPlayer';



const Paragraph = React.memo((paragraph: any) => {
  const { node }: any = paragraph
  const children_node = node.children
  if (children_node && children_node[0] && 'tagName' in children_node[0] && children_node[0].tagName === 'Img') {
    return (
      <>
        <ImageGallery srcs={[children_node[0].properties.src]} />
        {
          Array.isArray(paragraph.children) ? <div className='markdown-body-p'>{paragraph.children.slice(1)}</div> : null
        }
      </>
    )
  }
  return <div className='markdown-body-p'>{paragraph.children}</div>
});

Paragraph.displayName = 'Paragraph';



const MarkdownRenderer = React.memo(({ processedValue }: { processedValue: string }) => {

  return (
    <Suspense fallback={<div className='markdown-body' />}>
      <ReactMarkdown
        remarkPlugins={[
          remarkGfm,
          remarkMath,
          remarkBreaks,
        ]}
        rehypePlugins={[
          rehypeUnwrapImages,
          rehypeKatex,
          rehypeRaw as any,
          () => {
            return (tree) => {
              const iterate = (node: any) => {
                if (node.type === 'element' && node.properties?.ref)
                  delete node.properties.ref

                if (node.children) node.children.forEach(iterate)
              }
              tree.children.forEach(iterate)
            }
          },
        ]}
        disallowedElements={[
          'iframe',
          'head',
          'html',
          'meta',
          'link',
          'style',
          'body',
        ]}
        components={{
          pre: Pre,
          code: CodeBlock,
          a: Link,
          details: ThinkBlock,
          img: Img,
          p: Paragraph,
          button: Button,
          section: MultiImg,
          video: VideoPlayer,
          audio: AudioPlayer,
          div: (props: any) => {
            if (props['data-tool'] === 'true') {
              return React.createElement(ToolBlock, props);
            }
            return React.createElement('div', props);
          },
        }}
      >
        {processedValue}
      </ReactMarkdown>
    </Suspense>
  )
});

MarkdownRenderer.displayName = 'MarkdownRenderer';

const Markdown: React.FC<MarkdownProps> = ({ value }) => {
  // 使用 useMemo 缓存处理后的内容
  const processedValue = useMemo(() => preprocessContent(value || ''), [value]);

  return (
    <div className="markdown-body">
      <MarkdownRenderer processedValue={processedValue} />
    </div>
  );
};

export default React.memo(Markdown, (prevProps, nextProps) => {
  // 只有当 value 真正改变时才重新渲染
  return prevProps.value === nextProps.value;
});