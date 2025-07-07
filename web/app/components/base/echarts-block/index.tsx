import React, {
    forwardRef,
    memo,
    useCallback,
    useRef,
    useState,
    useMemo,
    useEffect
} from 'react'
import ReactEcharts from 'echarts-for-react'
import { v4 as uuidv4 } from 'uuid'
import {
    ZoomIn,
    ZoomOut,
    Download,
    ChevronLeft,
    ChevronRight,
    Edit,
    RotateCcw,
    Maximize,
    AlertCircle,
} from 'lucide-react'
import {
    TransformWrapper,
    TransformComponent,
    useControls,
} from 'react-zoom-pan-pinch'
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
import { Modal } from 'antd'
import Loading from '../loading-square'
import EChartsEditor, { EChartsEditorRef } from '../echarts-editor'
import { EChartsOption } from 'echarts'
import 'echarts-gl'
import './styles.css'
import './theme'
import { themeOptions } from './theme'
import '@ant-design/v5-patch-for-react-19';
import { debounce } from 'lodash-es'


interface EChartsComponentProps {
    option: EChartsOption
    renderer?: 'canvas' | 'svg'
    notMerge?: boolean
    lazyUpdate?: boolean
    style?: React.CSSProperties
}

const EChartsComponent = memo(
    forwardRef<HTMLDivElement, EChartsComponentProps>((props, ref) => {
        const {
            option,
            notMerge = false,
            lazyUpdate = true,
            style = {},
        } = props

        const [isErr, setIsErr] = useState(false)
        const [isCollapsed, setIsCollapsed] = useState(true)
        const [chartTheme, setChartTheme] = useState('light')
        const editorRef = useRef<EChartsEditorRef>(null)
        const [editorVisible, setEditorVisible] = useState(false)
        const [fullscreen, setFullscreen] = useState(false)
        const chartRef = useRef<ReactEcharts>(null)
        const [isLoading, setIsLoading] = useState(true)

        // Loading state with debounce
        const debouncedSetLoading = useMemo(
            () => debounce(() => setIsLoading(false), 300),
            []
        )

        const handleLoading = useCallback(() => {
            setIsLoading(true)
            debouncedSetLoading()
        }, [debouncedSetLoading])

        // Handle option changes
        useEffect(() => {
            handleLoading()
        }, [option, handleLoading])

        const MemoizedChart = useMemo(() => memo(
            ReactEcharts,
            (prevProps, nextProps) => {
                return (
                    prevProps.option === nextProps.option &&
                    prevProps.theme === nextProps.theme &&
                    prevProps.notMerge === nextProps.notMerge &&
                    prevProps.lazyUpdate === nextProps.lazyUpdate
                )
            }
        ), [])

        const openEditor = () => {
            try {
                setEditorVisible(true)
                if (editorRef.current && option) {
                    editorRef.current.setOption(option)
                }
            } catch {
                // Error handling
            }
        }

        const Controls = memo(({
            isCollapsed,
            onToggleCollapse,
            theme,
            onThemeChange,
            onOpenEditor,
            onFullscreen,
            onDownload,
        }: {
            isCollapsed: boolean
            onToggleCollapse: () => void
            theme: string
            onThemeChange: (theme: string) => void
            onOpenEditor: () => void
            onFullscreen: () => void
            onDownload: () => void
        }) => {
            const { zoomIn, zoomOut, resetTransform } = useControls()

            return (
                <div className="absolute bottom-2 left-2 bg-card/95 dark:bg-card/95 p-1 rounded-md shadow-md border border-border backdrop-blur-sm">
                    <div className="flex items-center gap-[1px]">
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
                                            onClick={onFullscreen}
                                        >
                                            <Maximize className="h-3 w-3" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>全屏</TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="iconOnly"
                                            size="sm"
                                            className="h-6 w-6 p-1"
                                            onClick={onDownload}
                                        >
                                            <Download className="h-3 w-3" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>下载</TooltipContent>
                                </Tooltip>

                                <div className="flex items-center gap-1 ml-1 pl-1 border-l">
                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                        主题:
                                    </span>
                                    <Select value={theme} onValueChange={onThemeChange}>
                                        <SelectTrigger size="sm" className="w-18 h-5 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {themeOptions.map((option) => (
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

        Controls.displayName = 'EChartsControls'

        const handleDownload = useCallback(() => {
            if (chartRef.current && option) {
                const echartInstance = chartRef.current.getEchartsInstance()
                const dataUrl = echartInstance.getDataURL({
                    type: 'png',
                    pixelRatio: 4,
                    backgroundColor: '#ffffff'
                })

                const link = document.createElement('a')
                link.href = dataUrl
                const imagename = uuidv4()
                link.download = `chart-${imagename}.png`
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
            }
        }, [option])

        const onChartReady = useCallback(() => {
            setIsLoading(false)
            setIsErr(false)
        }, [])

        const onChartError = useCallback(() => {
            setIsLoading(false)
            setIsErr(true)
        }, [])

        return (
            <div
                ref={ref}
                className='bg-card border border-border p-0 flex flex-col'
                style={{ height: '55vh', ...style }}
            >
                <div className='w-full h-full relative'>
                    <TransformWrapper
                        minScale={0.1}
                        maxScale={8}
                        initialScale={1}
                        wheel={{ step: 0.001, disabled: true }}
                        centerOnInit={true}
                        doubleClick={{ disabled: true }}
                        panning={{allowLeftClickPan:false ,allowMiddleClickPan: true}} 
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
                            <div className='w-full h-full p-1 flex items-center justify-center'>
                                {option && !isLoading && (
                                    <MemoizedChart
                                        ref={chartRef}
                                        option={option}
                                        theme={chartTheme}
                                        notMerge={notMerge}
                                        lazyUpdate={lazyUpdate}
                                        style={{ width: '100%', height: '100%' }}
                                        onChartReady={onChartReady}
                                        onEvents={{
                                            'error': onChartError
                                        }}
                                    />
                                )}
                            </div>
                        </TransformComponent>
                        {!isLoading && (
                            <Controls
                                isCollapsed={isCollapsed}
                                onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
                                theme={chartTheme}
                                onThemeChange={setChartTheme}
                                onOpenEditor={openEditor}
                                onFullscreen={() => setFullscreen(true)}
                                onDownload={handleDownload}
                            />
                        )}
                    </TransformWrapper>

                    {isLoading && !isErr && (
                        <div className='absolute inset-0 flex items-center justify-center  backdrop-blur-sm'>
                            <Loading />
                        </div>
                    )}

                    {isErr && !isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm">
                            <Card className="p-6 max-w-md border-destructive/20 bg-destructive/5">
                                <div className="flex items-center gap-3 text-destructive">
                                    <AlertCircle className="h-5 w-5" />
                                    <div>
                                        <h3 className="font-medium">图表渲染错误</h3>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            请检查 ECharts 配置是否正确
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}

                    {editorVisible && (
                        <EChartsEditor
                            inittheme={chartTheme}
                            visible={editorVisible}
                            onClose={() => setEditorVisible(false)}
                            initialOption={option}
                        />
                    )}

            <Modal
                title="全屏预览"
                open={fullscreen}
                onCancel={() => setFullscreen(false)}
                footer={null}
                width='80vw'
                style={{ top: '8vh' }}
                className='echarts-full-modal'
                destroyOnClose={false}
            >
                <div className='w-full h-full'>  
                    {option && (
                        <MemoizedChart
                            option={option}
                            theme={chartTheme}
                            notMerge={notMerge}
                            lazyUpdate={lazyUpdate}
                            style={{ width: '100%', height: '100%' }}  
                            onChartReady={(chart) => {
                                const resizeObserver = new ResizeObserver(() => {
                                    chart.resize();
                                });
                                resizeObserver.observe(chart.getDom().parentElement);
                                return () => resizeObserver.disconnect();
                            }}
                        />
                    )}
                </div>
            </Modal>
                </div>
            </div>
        )
    })
)

EChartsComponent.displayName = 'EChartsComponent'
export default EChartsComponent