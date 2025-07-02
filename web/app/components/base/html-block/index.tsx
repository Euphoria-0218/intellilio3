import React, {
    useState,
    forwardRef,
    useImperativeHandle,
    useCallback,
    memo,
} from 'react'
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle 
} from '@/app/components/ui/dialog'
import {
    Card,
    CardContent
} from '@/app/components/ui/card'
import { AlertCircleIcon } from 'lucide-react'
import Loading from '../loading-square';

// 定义 Props 类型
interface HtmlRunnerProps {
    initialHtml?: string;
    html?: string;
    autoRun?: boolean;
    loading?: boolean;
}

// 定义 Ref 类型
export interface HtmlRunnerRef {
    open: (html?: string) => void
    close: () => void
    runCode: (html?: string) => void
}

// 组件定义
const HtmlRunner = forwardRef<HtmlRunnerRef, HtmlRunnerProps>((props, ref) => {
    const [visible, setVisible] = useState(false)
    const [htmlCode, setHtmlCode] = useState<string>(props.initialHtml || '')
    const [srcDoc, setSrcDoc] = useState<string>('')
    const [error, setError] = useState<string | null>(null)
    const ismobile = window.innerWidth < 768

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
        open: (html?: string) => {
            if (html !== undefined) setHtmlCode(html)
            setVisible(true)
        },
        close: () => setVisible(false),
        runCode: (html?: string) => {
            if (html !== undefined) setHtmlCode(html)
            updateIframeContent(html ?? htmlCode)
        },
    }))

    // 更新 iframe 内容，使用 useCallback 稳定函数引用
    const updateIframeContent = useCallback(
        (code?: string) => {
            try {
                setSrcDoc(code ?? htmlCode)
                setError(null) // 清除之前的错误
            } catch {
                setError('渲染失败')
            }
        },
        [htmlCode]
    )

    // 处理iframe加载错误
    const handleIframeError = useCallback(() => {
        setError('加载失败')
    }, [])

    return (
        <Dialog open={visible} onOpenChange={setVisible}>
            <DialogContent 
                className={`${ismobile ? 'w-[95vw] max-w-[95vw]' : 'w-[55vw] max-w-[55vw]'} min-h-[90vh] p-4`}
                aria-describedby="html-preview-description"
            >
                <DialogHeader>
                    <DialogTitle>网页预览</DialogTitle>
                </DialogHeader>
                
                <div className="flex flex-col min-h-[82vh] max-h-[82vh]" >
                    <div className="flex-1 border border-border rounded-lg overflow-hidden bg-background">
                        {props.loading ? (
                            <div className="flex items-center justify-center h-full">
                                <Loading/>
                            </div>
                        ) : error ? (
                            <Card className="m-4 border-destructive bg-destructive/5">
                                <CardContent className="flex items-center gap-3 p-4">
                                    <AlertCircleIcon className="size-5 text-destructive flex-shrink-0" />
                                    <div>
                                        <div className="font-medium text-destructive">HTML渲染错误</div>
                                        <div className="text-sm text-muted-foreground mt-1">{error}</div>
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <iframe
                                srcDoc={srcDoc}
                                title='html-preview'
                                sandbox='allow-scripts allow-forms allow-modals'
                                className="w-full h-full border-none rounded-lg"
                                onError={handleIframeError}
                            />
                        )}
                    </div>
                </div>
                
                <div id="html-preview-description" className="sr-only">
                    HTML代码预览窗口，显示渲染后的网页内容
                </div>
            </DialogContent>
        </Dialog>
    )
})

// 设置 displayName
HtmlRunner.displayName = 'HtmlRunner'

export default memo(HtmlRunner)