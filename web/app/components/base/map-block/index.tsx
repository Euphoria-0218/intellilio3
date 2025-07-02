'use client';
import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import Loading from '../loading-square';

interface MarkerData {
    position: [number, number];
    title: string;
}

interface PathData {
    path: [number, number][];
    strokeWeight?: number;
    strokeColor?: string;
    lineJoin?: string;
}

interface MapData {
    markers?: any[];
    polylines?: any[];
    center?: [number, number];
    zoom?: number;
}

interface MapContainerProps {
    markers?: MarkerData[];
    polylines?: PathData[];
    center?: [number, number];
    zoom?: number;
    dataJson?: string;
    height?: string;
    width?: string;
}

const MapContainer: React.FC<MapContainerProps> = ({
    markers,
    polylines,
    center = [118.91025, 32.106838],
    zoom = 15,
    dataJson,
    height = '500px',
    width = '100%'
}) => {
    // 状态管理
    const [isMapReady, setIsMapReady] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isValidJson, setIsValidJson] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isDataStable, setIsDataStable] = useState(true); 
    const [previousData, setPreviousData] = useState<string>('');
    const mapRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const parsedData = useMemo(() => {
        // 如果数据不稳定，返回空数据
        if (!isDataStable) {
            return { markers: undefined, polylines: undefined, center: undefined, zoom: undefined };
        }
        if (!dataJson) return { markers: undefined, polylines: undefined, center: undefined, zoom: undefined };
        try {
            const data: MapData = JSON.parse(dataJson);
            let parsedMarkers: MarkerData[] | undefined = undefined;
            if (data.markers && Array.isArray(data.markers)) {
                parsedMarkers = data.markers.map((marker: any, index: number): MarkerData => {
                    if (!marker.position || !Array.isArray(marker.position) || marker.position.length !== 2) {
                        throw new Error(`标记点 ${index} 的 position 格式不正确`);
                    }
                    return {
                        position: [Number(marker.position[0]), Number(marker.position[1])],
                        title: marker.title || `标记点 ${index + 1}`
                    };
                });
            }
            
            // 解析折线
            let parsedPolylines: PathData[] | undefined = undefined;
            if (data.polylines && Array.isArray(data.polylines)) {
                parsedPolylines = data.polylines.map((polyline: any, index: number): PathData => {
                    if (!polyline.path || !Array.isArray(polyline.path)) {
                        throw new Error(`折线 ${index} 的 path 格式不正确`);
                    }
                    const path = polyline.path.map((point: any, pointIndex: number) => {
                        if (!Array.isArray(point) || point.length !== 2) {
                            throw new Error(`折线 ${index} 的第 ${pointIndex} 个坐标点格式不正确`);
                        }
                        return [Number(point[0]), Number(point[1])] as [number, number];
                    });
                    return {
                        path,
                        strokeWeight: polyline.strokeWeight ? Number(polyline.strokeWeight) : 2,
                        strokeColor: polyline.strokeColor || 'red',
                        lineJoin: polyline.lineJoin || 'round'
                    };
                });
            }
            
            // 解析center和zoom
            let parsedCenter: [number, number] | undefined = undefined;
            if (data.center && Array.isArray(data.center) && data.center.length === 2) {
                parsedCenter = [Number(data.center[0]), Number(data.center[1])];
            }
            
            let parsedZoom: number | undefined = undefined;
            if (data.zoom !== undefined && data.zoom !== null) {
                parsedZoom = Number(data.zoom);
            }
            
            return { 
                markers: parsedMarkers, 
                polylines: parsedPolylines, 
                center: parsedCenter, 
                zoom: parsedZoom 
            };
        } catch (error) {
            setError(error instanceof Error ? error.message : 'JSON 解析失败');
            return { markers: undefined, polylines: undefined, center: undefined, zoom: undefined };
        }
    }, [dataJson, isDataStable]);
    
    // 获取最终要渲染的数据
    const finalMarkers = parsedData.markers || markers;
    const finalPolylines = parsedData.polylines || polylines;
    const finalCenter = parsedData.center || center;
    const finalZoom = parsedData.zoom !== undefined ? parsedData.zoom : zoom;
    
    // 判断是否应该显示地图
    const shouldShowMap = isDataStable && isValidJson;
    const showLoadingOverlay = !isDataStable;
    
    // 初始化地图
    const initializeMap = useCallback(async () => {
        if (typeof window === 'undefined') return;
        
        try {
            if (!containerRef.current) {
                setTimeout(initializeMap, 100);
                return;
            }
            
            const { default: AMapLoader } = await import('@amap/amap-jsapi-loader');
            
            const AMap = await AMapLoader.load({
                key: "f7ceff35e62cabfe368b1f941ecdbb1c",
                version: "2.0",
                plugins: ["AMap.Scale"],
            });

            mapRef.current = new AMap.Map(containerRef.current, {
                viewMode: "3D",
                zoom: finalZoom,
                center: finalCenter,
            });

            setIsMapReady(true);
            
        } catch  {
            setError(`地图加载失败`);
        }
    }, [finalCenter, finalZoom]);
    
    const updateMapData = useCallback(async (markers?: MarkerData[], polylines?: PathData[]) => {
        if (!mapRef.current || typeof window === 'undefined') return;
        
        try {
            setError(null);
            
            // 清除现有的覆盖物
            mapRef.current.clearMap();
            
            // 添加标记点
            if (markers && markers.length > 0) {
                markers.forEach((markerData) => {
                    const marker = new (window as any).AMap.Marker({
                        position: new (window as any).AMap.LngLat(markerData.position[0], markerData.position[1]),
                        title: markerData.title,
                    });
                    mapRef.current.add(marker);
                });
            }
            
            // 添加折线
            if (polylines && polylines.length > 0) {
                polylines.forEach((polylineData) => {
                    const path = polylineData.path.map(point => 
                        new (window as any).AMap.LngLat(point[0], point[1])
                    );
                    
                    const polyline = new (window as any).AMap.Polyline({
                        path: path,
                        strokeWeight: polylineData.strokeWeight || 2,
                        strokeColor: polylineData.strokeColor || "red",
                        lineJoin: polylineData.lineJoin || "round",
                    });
                    mapRef.current.add(polyline);
                });
            }
            
        } catch {
            setError('地图数据更新失败');
        }
    }, []);
    
    useEffect(() => {
        const newData = dataJson || '';
        
        if (!newData) {
            setIsValidJson(true);
            setIsDataStable(true);
            setIsLoading(false);
            return;
        }

        try {
            JSON.parse(newData);
            setIsValidJson(true);
        } catch {
            setIsValidJson(false);
            setIsDataStable(false);
            setIsLoading(false);
            return;
        }

        if (previousData === newData && newData !== '') {
            setIsDataStable(true);
            setIsLoading(false);
        } else {
            setIsDataStable(false);
            setIsLoading(true);
            if (mapRef.current && isMapReady) {
                mapRef.current.clearMap();
            }
        }

        setPreviousData(newData);
        
    }, [dataJson, isMapReady, previousData]);
    
    // 初始化地图（只在应该显示地图时初始化）
    useEffect(() => {
        if (!shouldShowMap) {
            // 如果不应该显示地图，清理现有实例
            if (mapRef.current) {
                mapRef.current.destroy();
                mapRef.current = null;
                setIsMapReady(false);
            }
            return;
        }
        
        if (mapRef.current && isMapReady) {
            return;
        }
        
        const timer = setTimeout(() => {
            initializeMap();
        }, 0);
        
        return () => {
            clearTimeout(timer);
        };
    }, [initializeMap, shouldShowMap, isMapReady]);

    // 清理地图实例
    useEffect(() => {
        return () => {
            if (mapRef.current) {
                mapRef.current.destroy();
                mapRef.current = null;
                setIsMapReady(false);
            }
        };
    }, []);
    
    // 监听数据变化，实时更新地图
    useEffect(() => {
        if (!isMapReady || !shouldShowMap) return;
        
        // 只有在数据稳定时才渲染地图
        if (isDataStable) {
            updateMapData(finalMarkers, finalPolylines);
        }
    }, [isMapReady, shouldShowMap, finalMarkers, finalPolylines, isDataStable, updateMapData]);
    
    return (
        <div 
            style={{ 
                height, 
                width,
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: showLoadingOverlay ? '#f8fafc' : 'transparent'
            }}
        >
            {/* 完整的加载覆盖层 */}
            {showLoadingOverlay && (
                <div 
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(248, 250, 252, 0.95)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 20,
                        borderRadius: '8px'
                    }}
                >
                    <Loading />
                    <div 
                        style={{
                            color: '#64748b',
                            fontSize: '14px',
                            fontWeight: '500',
                            marginTop: '16px'
                        }}
                    >
                        {!isDataStable ? '等待输入稳定...' : '正在渲染地图...'}
                    </div>
                </div>
            )}
            
            {/* JSON 格式错误提示 */}
            {!isValidJson && dataJson && !isLoading && (
                <div 
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 10,
                        backgroundColor: 'rgba(239, 68, 68, 0.95)',
                        color: 'white',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backdropFilter: 'blur(4px)',
                        textAlign: 'center'
                    }}
                >
                    JSON 格式错误
                </div>
            )}
            
            {/* 错误提示 */}
            {error && !showLoadingOverlay && (
                <div 
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 10,
                        backgroundColor: 'rgba(239, 68, 68, 0.9)',
                        color: 'white',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backdropFilter: 'blur(4px)'
                    }}
                >
                    {error}
                </div>
            )}
            
            {/* 只在应该显示地图时才渲染地图容器 */}
            {shouldShowMap && (
                <div 
                    ref={containerRef}
                    style={{ 
                        height: '100%', 
                        width: '100%', 
                        padding: 0, 
                        margin: 0, 
                        borderRadius: '8px'
                    }} 
                />
            )}
            

        </div>
    );
};

export default MapContainer;