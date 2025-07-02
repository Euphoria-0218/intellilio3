import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { showSuccess, showError } from '@/utils/toast';
import copy from 'copy-to-clipboard'

const MobileCopyButton = ({ content  }: { content: string }) => {
  const [copied, setCopied] = useState(false);
  
  const onCopy = async () => {
    try {
      copy(content);
      setCopied(true);
      showSuccess('复制成功')
      setTimeout(() => {
        setCopied(false);
      }, 1000);
    } catch {
      showError('复制失败')
      setTimeout(() => {
        setCopied(false);
      }, 1000);
    }
  };

  return (
    <button
      onClick={onCopy}
      className="size-6 inline-flex rounded-sm p-1 hover:bg-muted transition-colors items-center justify-center text-muted-foreground hover:text-foreground"
    >
      {copied ? (
        <Check className="size-4" />
      ) : (
        <Copy className="size-4" />
      )}
    </button>
  );
};

export default MobileCopyButton;
