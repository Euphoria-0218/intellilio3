import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { showSuccess, showError } from '@/utils/toast';
import copy from 'copy-to-clipboard'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/app/components/ui/tooltip";
import { removeThinkAndToolTags } from "./text-process";

const CopyButton = ({ content  }: { content: string }) => {
  const [copied, setCopied] = useState(false);
  
  const onCopy = async () => {
    try {
      copy(removeThinkAndToolTags(content));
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
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onCopy}
            className="size-6 hover:bg-accent rounded-sm flex items-center justify-center"
          >
            {copied ? (
              <Check className="size-4 text-muted-foreground hover:text-foreground" />
            ) : (
              <Copy className="size-4 text-muted-foreground hover:text-foreground" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{copied ? '已复制' : '复制'}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default CopyButton;
