import React, {
    forwardRef,
    memo,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react'
import { Markmap } from 'markmap-view'
import { transformer } from './markmap'
import { v4 as uuidv4 } from 'uuid'
import {
    AlertCircle,
    ZoomIn,
    ZoomOut,
    Image as ImageIcon,
    Download,
    RotateCcw,
} from 'lucide-react'
import {
    TransformWrapper,
    TransformComponent,
    useControls,
} from 'react-zoom-pan-pinch'

import { Button } from '@/app/components/ui/button'
import { Card } from '@/app/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/app/components/ui/tooltip'
import ImageView from '../image-view'
import toast from 'react-hot-toast'

interface MindmapChartProps {
    PrimitiveCode: string
}

const MindmapControls = memo(({
    onShowPreview,
    onDownload,
    canDownload,
}: {
    onShowPreview: () => void
    onDownload: () => void
    canDownload: boolean
}) => {
    const { zoomIn, zoomOut, resetTransform, centerView } = useControls()

    const handleReset = useCallback(() => {
        resetTransform()
        // 延迟一下确保重置完成后再居中
        setTimeout(() => {
            centerView(1, 50) // 1倍缩放，200ms动画
        }, 10)
    }, [resetTransform, centerView])

    return (
        <div className="absolute bottom-2 left-2 bg-card/95 dark:bg-card/95 p-1 rounded-md shadow-md border border-border backdrop-blur-sm">
            <div className="flex items-center gap-0.5">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="iconOnly"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => zoomIn()}
                        >
                            <ZoomIn className="h-3 w-3" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>放大</TooltipContent>
                </Tooltip>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="iconOnly"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => zoomOut()}
                        >
                            <ZoomOut className="h-3 w-3" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>缩小</TooltipContent>
                </Tooltip>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="iconOnly"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={handleReset}
                        >
                            <RotateCcw className="h-3 w-3" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>重置</TooltipContent>
                </Tooltip>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="iconOnly"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={onShowPreview}
                        >
                            <ImageIcon className="h-3 w-3" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>预览</TooltipContent>
                </Tooltip>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="iconOnly"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={onDownload}
                            disabled={!canDownload}
                        >
                            <Download className="h-3 w-3" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>下载</TooltipContent>
                </Tooltip>
            </div>
        </div>
    )
})

MindmapControls.displayName = 'MindmapControls'

const ErrorAlert = memo(() => (
    <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm">
        <Card className="p-6 max-w-md border-destructive/20 bg-destructive/5">
            <div className="flex items-center gap-3 text-destructive">
                <AlertCircle className="h-5 w-5" />
                <div>
                    <h3 className="font-medium">思维导图渲染错误</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        请检查 Markdown 格式是否正确
                    </p>
                </div>
            </div>
        </Card>
    </div>
))

ErrorAlert.displayName = 'ErrorAlert'

const MindmapChart = memo(
    forwardRef<HTMLDivElement, MindmapChartProps>((props, ref) => {
        const [isErr, setIsErr] = useState(false)
        const [visible, setVisible] = useState(false)
        const [svgDataUrl, setSvgDataUrl] = useState<string | null>(null)
        const [isInitialized, setIsInitialized] = useState(false)
        
        // Ref for SVG element
        const refSvg = useRef<SVGSVGElement>(null)
        // Ref for markmap object
        const refMm = useRef<Markmap | null>(null)

        const handleShowPreview = useCallback(() => {
            setVisible(true)
        }, [])

        const handleDownload = useCallback(() => {
            if (!svgDataUrl) return

            // 创建一个临时的 Image 元素来获取 SVG 尺寸
            const img = document.createElement('img')
            img.onload = () => {
                const scaleFactor = 6 // 6倍分辨率大幅提升清晰度
                const canvas = document.createElement('canvas')
                canvas.width = img.width * scaleFactor
                canvas.height = img.height * scaleFactor
                const context = canvas.getContext('2d')

                if (context) {
                    // 启用更高质量的渲染设置
                    context.imageSmoothingEnabled = true
                    context.imageSmoothingQuality = 'high'
                    
                    // 设置白色背景
                    context.fillStyle = 'white'
                    context.fillRect(0, 0, canvas.width, canvas.height)
                    
                    // 绘制SVG到Canvas
                    context.drawImage(img, 0, 0, canvas.width, canvas.height)
                    
                    // 转换为PNG并下载，使用最高质量
                    const dataUrl = canvas.toDataURL('image/png', 1.0)
                    const link = document.createElement('a')
                    link.href = dataUrl
                    const imagename = uuidv4()
                    link.download = `mindmap-${imagename}-hd.png`
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                }
            }
            img.src = svgDataUrl
        }, [svgDataUrl])

        // 检查SVG是否已完全渲染
        const checkSvgRendered = useCallback((svgElement: SVGSVGElement): boolean => {
            try {
                const bbox = svgElement.getBBox()
                // 检查是否有有效的边界框，以及SVG是否有子元素
                return bbox.width > 0 && bbox.height > 0 && svgElement.children.length > 0
            } catch {
                return false
            }
        }, [])

        const generatePreviewImage = useCallback((maxRetries = 3, currentRetry = 0) => {
            if (!refSvg.current) return
            
            const svgElement = refSvg.current
            
            // 检查SVG是否已完全渲染
            if (!checkSvgRendered(svgElement)) {
                if (currentRetry < maxRetries) {
                    // 如果还没有渲染完成，继续等待并重试
                    setTimeout(() => {
                        generatePreviewImage(maxRetries, currentRetry + 1)
                    }, 200 * (currentRetry + 1)) // 递增等待时间
                }
                return
            }
            
            try {
                const bbox = svgElement.getBBox()
                if (bbox.width > 0 && bbox.height > 0) {
                    // 添加一些边距
                    const padding = 30
                    const scaleFactor = 3 // 6倍分辨率大幅提升清晰度
                    const width = (bbox.width + 2 * padding) * scaleFactor
                    const height = (bbox.height + 2 * padding) * scaleFactor
                    const viewBox = `${bbox.x - padding} ${bbox.y - padding} ${bbox.width + 2 * padding} ${bbox.height + 2 * padding}`
                    
                    // 克隆SVG元素以避免修改原始元素
                    const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement
                    clonedSvg.setAttribute('viewBox', viewBox)
                    clonedSvg.setAttribute('width', String(width))
                    clonedSvg.setAttribute('height', String(height))
                    
                    // 设置更高质量的渲染属性
                    clonedSvg.setAttribute('style', 'shape-rendering: geometricPrecision; text-rendering: geometricPrecision;')
                    
                    const serializer = new XMLSerializer()
                    const svgString = serializer.serializeToString(clonedSvg)
                    const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`
                    setSvgDataUrl(dataUrl)
                }
            } catch {
                toast.error('生成预览图片失败')
            }
        }, [checkSvgRendered])

        // 初始化 markmap
        useEffect(() => {
            if (refMm.current || !refSvg.current) return
            
            try {
                const mm = Markmap.create(refSvg.current, {
                    duration: 50,
                    maxWidth: 0,
                    initialExpandLevel: -1,
                })
                refMm.current = mm
                setIsInitialized(true)
                setIsErr(false)
            } catch {
                setIsErr(true)
            }
        }, [])

        // 处理数据更新
        useEffect(() => {
            const mm = refMm.current
            if (!mm || !props.PrimitiveCode || !isInitialized) return
            
            try {
                const { root } = transformer.transform(props.PrimitiveCode)
                mm.setData(root).then(() => {
                    // 第一次渲染
                    mm.fit(20)
                    
                    // 强制进行第二次渲染以确保完整显示
                    setTimeout(() => {
                        mm.setData(root).then(() => {
                            mm.fit(20)
                            // 等待第二次渲染完成后生成预览图片
                            setTimeout(() => {
                                generatePreviewImage()
                            }, 100)
                        })
                    }, 100) // 等待第一次渲染完成
                })
                setIsErr(false)
            } catch {
                setIsErr(true)
            }
        }, [props.PrimitiveCode, isInitialized, generatePreviewImage])

        return (
            <div
                ref={ref}
                className="h-[55vh] max-h-[65vh] bg-card border border-border p-0 overflow-hidden"
            >
                <div className="w-full h-full relative">
                    {!isErr && (
                        <>
                            <TransformWrapper
                                minScale={0.1}
                                maxScale={8}
                                initialScale={1}
                                wheel={{ step: 0.01, disabled: true }}
                                doubleClick={{ disabled: true }}
                                centerZoomedOut={true}
                                centerOnInit={true}
                                limitToBounds={false}
                            >
                                <TransformComponent
                                    wrapperStyle={{
                                        width: '100%',
                                        height: '100%',
                                    }}
                                    contentStyle={{
                                        width: '100%',
                                        height: '100%',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}
                                >
                                    <div className="w-full h-full p-1 flex items-center justify-center">
                                        <svg 
                                            ref={refSvg} 
                                            className="min-w-full min-h-full"
                                            style={{ width: '100%', height: '100%'}}
                                        />
                                    </div>
                                </TransformComponent>
                                
                                <MindmapControls
                                    onShowPreview={handleShowPreview}
                                    onDownload={handleDownload}
                                    canDownload={!!svgDataUrl}
                                />
                            </TransformWrapper>

                            {svgDataUrl && (
                                <ImageView
                                    src={svgDataUrl}
                                    className="hidden"
                                    showDownload={true}
                                    downloadName={`mindmap-preview-${uuidv4()}.png`}
                                    preview={{
                                        visible: visible,
                                        onVisibleChange: (visible) => {
                                            setVisible(visible)
                                        }
                                    }}
                                />
                            )}
                        </>
                    )}

                    {isErr && <ErrorAlert />}
                </div>
            </div>
        )
    })
)

MindmapChart.displayName = 'MindmapChart'
export default MindmapChart
