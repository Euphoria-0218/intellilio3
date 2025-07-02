import { v4 as uuidv4 } from 'uuid'

export function downloadHtml(htmlString: string): void {

    const uuidname = uuidv4();
    const filename = `html-${uuidname}`
    // 检查是否在浏览器环境
    if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof Blob === 'undefined') {
      return;
    }
  
    try {
      // 创建 Blob 对象（显式指定类型）
      const blob: Blob = new Blob([htmlString], { 
        type: 'text/html;charset=utf-8' 
      });
  
      // 创建下载链接
      const url: string = URL.createObjectURL(blob);
      const a: HTMLAnchorElement = document.createElement('a');
      a.href = url;
      a.download = filename.endsWith('.html') ? filename : `${filename}.html`;
      
      // 添加链接到 DOM 并触发点击
      document.body.appendChild(a);
      a.click();
      
      // 清理资源
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
    } catch {
        return;
    }
  }