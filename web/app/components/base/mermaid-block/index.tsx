import React, {
    forwardRef,
    memo,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react'
import mermaid from 'mermaid'
import { v4 as uuidv4 } from 'uuid'
import {
    AlertCircle,
    ZoomIn,
    ZoomOut,
    Image as ImageIcon,
    Download,
    ChevronLeft,
    ChevronRight,
    Edit,
    RotateCcw,
} from 'lucide-react'
import {
    TransformWrapper,
    TransformComponent,
    useControls,
} from 'react-zoom-pan-pinch'
import { debounce } from 'lodash-es'

import { Button } from '@/app/components/ui/button'
import { Card } from '@/app/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/app/components/ui/tooltip'
import MermaidEditor, { MermaidEditorRef } from '../mermaid-editor'
import ImageView from '../image-view'

const svgToBase64 = async (svgGraph: string) => {
    const svgBytes = new TextEncoder().encode(svgGraph)
    const blob = new Blob([svgBytes], { type: 'image/svg+xml;charset=utf-8' })
    return URL.createObjectURL(blob)
}

export function cleanUpSvgCode(svgCode: string): string {
    return svgCode.replaceAll('<br>', '<br/>')
}

const THEME_OPTIONS = [
    { label: '默认', value: 'default' },
    { label: '浅灰', value: 'neutral' },
    { label: '基础', value: 'base' },
    { label: '暗黑', value: 'dark' },
    { label: '森绿', value: 'forest' },
] as const

const LOOK_OPTIONS = [
    { label: '经典', value: 'classic' },
    { label: '手绘', value: 'handDrawn' },
] as const

interface MermaidChartProps {
    PrimitiveCode: string
}

type Theme = 'neutral' | 'default' | 'base' | 'dark' | 'forest'
type Look = 'classic' | 'handDrawn'

const MermaidControls = memo(({
    isCollapsed,
    onToggleCollapse,
    theme,
    look,
    onThemeChange,
    onLookChange,
    onOpenEditor,
    onShowPreview,
    onDownload,
    canDownload,
}: {
    isCollapsed: boolean
    onToggleCollapse: () => void
    theme: Theme
    look: Look
    onThemeChange: (theme: Theme) => void
    onLookChange: (look: Look) => void
    onOpenEditor: () => void
    onShowPreview: () => void
    onDownload: () => void
    canDownload: boolean
}) => {
    const { zoomIn, zoomOut, resetTransform } = useControls()

    return (
        <div className="absolute bottom-2 left-2 bg-card/95 dark:bg-card/95 p-1 rounded-md shadow-md border border-border backdrop-blur-sm">
            <div className="flex items-center gap-0.5">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="iconOnly"
                            size="sm"
                            className="h-6 w-6 p-1"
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
                            className="h-6 w-6 p-1"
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
                            className="h-6 w-6 p-1"
                            onClick={() => resetTransform()}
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
                            className="h-6 w-6 p-1"
                            onClick={onToggleCollapse}
                        >
                            {isCollapsed ? (
                                <ChevronLeft className="h-3 w-3" />
                            ) : (
                                <ChevronRight className="h-3 w-3" />
                            )}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>{isCollapsed ? '展开设置' : '收起设置'}</TooltipContent>
                </Tooltip>

                {!isCollapsed && (
                    <>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="iconOnly"
                                    size="sm"
                                    className="h-6 w-6 p-1"
                                    onClick={onOpenEditor}
                                >
                                    <Edit className="h-3 w-3" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>编辑</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="iconOnly"
                                size="sm"
                                className="h-6 w-6 p-1"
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
                                className="h-6 w-6 p-1"
                                onClick={onDownload}
                                disabled={!canDownload}
                            >
                                <Download className="h-3 w-3" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>下载</TooltipContent>
                    </Tooltip>
                        <div className="flex items-center gap-0.5 ml-1 pl-1 border-l">
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                主题:
                            </span>
                            <Select value={theme} onValueChange={onThemeChange}>
                                <SelectTrigger size="sm" className="w-18 h-5 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {THEME_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center gap-1">
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                风格:
                            </span>
                            <Select value={look} onValueChange={onLookChange}>
                                <SelectTrigger size="sm" className="w-18 h-5 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {LOOK_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
})

MermaidControls.displayName = 'MermaidControls'

const ErrorAlert = memo(() => (
            <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm">
        <Card className="p-6 max-w-md border-destructive/20 bg-destructive/5">
            <div className="flex items-center gap-3 text-destructive">
                <AlertCircle className="h-5 w-5" />
                <div>
                    <h3 className="font-medium">图表渲染错误</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        请检查 Mermaid 语法是否正确
                    </p>
                </div>
            </div>
        </Card>
    </div>
))

ErrorAlert.displayName = 'ErrorAlert'

const MermaidChart = memo(
    forwardRef<HTMLDivElement, MermaidChartProps>((props, ref) => {
        const [svgCode, setSvgCode] = useState<string | null>(null)
        const [cleanedSvg, setCleanedSvg] = useState<string | null>(null)
        const [isErr, setIsErr] = useState(false)
        const [visible, setVisible] = useState(false)
        const [isCollapsed, setIsCollapsed] = useState(true)
        const [theme, setTheme] = useState<Theme>('default')
        const [look, setLook] = useState<Look>('classic')
        const [editorVisible, setEditorVisible] = useState(false)
        
        const editorRef = useRef<MermaidEditorRef>(null)

        const handleOpenEditor = useCallback(() => {
            setEditorVisible(true)
            editorRef.current?.setCode(props.PrimitiveCode)
        }, [props.PrimitiveCode])

        const handleToggleCollapse = useCallback(() => {
            setIsCollapsed(prev => !prev)
        }, [])

        const handleShowPreview = useCallback(() => {
            setVisible(true)
        }, [])

        const handleDownload = useCallback((svgString: string | null) => {
            if (!svgString) return

            const parser = new DOMParser()
            const svgDoc = parser.parseFromString(svgString, 'image/svg+xml')
            const svgElement = svgDoc.documentElement

            let width = 300
            let height = 300

            const widthAttr = svgElement.getAttribute('width')
            const heightAttr = svgElement.getAttribute('height')

            if (widthAttr) {
                const parsedWidth = parseFloat(widthAttr)
                if (!isNaN(parsedWidth)) {
                    width = parsedWidth
                }
            }

            if (heightAttr) {
                const parsedHeight = parseFloat(heightAttr)
                if (!isNaN(parsedHeight)) {
                    height = parsedHeight
                }
            }

            const scaleFactor = 8; // 3倍分辨率提升清晰度
            const canvas = document.createElement('canvas');
            canvas.width = width * scaleFactor;
            canvas.height = height * scaleFactor;
            const context = canvas.getContext('2d');

            if (context) {
                context.imageSmoothingEnabled = true;
                context.imageSmoothingQuality = 'high';
                const img = document.createElement('img')
                img.onload = () => {
                    context.drawImage(img, 0, 0, width * scaleFactor, height * scaleFactor)
                    const dataUrl = canvas.toDataURL('image/png', 1.0)
                    const link = document.createElement('a')
                    link.href = dataUrl
                    const imagename = uuidv4()
                    link.download = `${imagename}.png`
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                }
                img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`
            }
        }, [])

        const renderMermaidChart = useCallback(
            async (primitiveCode: string) => {
                setSvgCode(null)
                setIsErr(false)

                try {
                    if (typeof window !== 'undefined') {
                        const svgGraph = await mermaid.render('MermaidChart', primitiveCode)
                        const cleanedSvg = cleanUpSvgCode(svgGraph.svg)
                        setCleanedSvg(cleanedSvg)
                        setSvgCode(await svgToBase64(cleanedSvg))
                    }
                } catch {
                    setIsErr(true)
                }
            },
            []
        )

        // eslint-disable-next-line react-hooks/exhaustive-deps
        const debouncedRenderMermaidChart = useCallback(
            debounce(renderMermaidChart, 150),
            [renderMermaidChart]
        )

        useEffect(() => {
            mermaid.initialize({
                startOnLoad: true,
                theme,
                look,
                flowchart: { htmlLabels: true, useMaxWidth: false },
                suppressErrorRendering: true,
            })

            debouncedRenderMermaidChart(props.PrimitiveCode)

            return () => {
                debouncedRenderMermaidChart.cancel()
            }
        }, [props.PrimitiveCode, theme, look, debouncedRenderMermaidChart])

        return (
            <div
                ref={ref}
                className="h-[55vh] bg-card border border-border p-0 overflow-hidden"
            >
                <div className="w-full h-full relative">
                    {svgCode && !isErr && (
                        <>
                            <TransformWrapper
                                minScale={0.1}
                                maxScale={8}
                                initialScale={1}
                                wheel={{ step: 0.01, disabled: true }}
                                doubleClick={{ disabled: true }}
                                centerZoomedOut={true}
                            >
                                <TransformComponent
                                    wrapperStyle={{
                                        width: '100%',
                                        height: '100%',
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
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
                                        <img
                                            src={svgCode}
                                            alt={"mermaid diagram " + uuidv4()}
                                            className="max-w-full max-h-full"
                                        />
                                    </div>
                                </TransformComponent>
                                
                                <MermaidControls
                                    isCollapsed={isCollapsed}
                                    onToggleCollapse={handleToggleCollapse}
                                    theme={theme}
                                    look={look}
                                    onThemeChange={setTheme}
                                    onLookChange={setLook}
                                    onOpenEditor={handleOpenEditor}
                                    onShowPreview={handleShowPreview}
                                    onDownload={() => handleDownload(cleanedSvg)}
                                    canDownload={!!cleanedSvg}
                                />
                            </TransformWrapper>

                            <ImageView
                                src={svgCode}
                                className="hidden"
                                showDownload={true}
                                downloadName={`mermaid-diagram-preview-${uuidv4()}.png`}
                                preview={
                                    {
                                        visible: visible,
                                        onVisibleChange: (visible) => {
                                            setVisible(visible)
                                        }
                                    }
                                }
                            />


                            <MermaidEditor
                                ref={editorRef}
                                visible={editorVisible}
                                onClose={() => setEditorVisible(false)}
                            />
                        </>
                    )}

                    {isErr && <ErrorAlert />}
                </div>
            </div>
        )
    })
)

MermaidChart.displayName = 'MermaidChart'
export default MermaidChart