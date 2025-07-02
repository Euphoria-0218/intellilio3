// hooks/useDevice.ts
import { useEffect, useState } from 'react';
import { isMobileDevice, getDeviceType } from '@/utils/device';

// 返回是否移动端
export const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState(false);


  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateDeviceStatus = () => {
      setIsMobile(isMobileDevice());
    };    // 初始检测
    updateDeviceStatus();

    const width = document.documentElement.clientWidth;
    if(width<800){
      setIsMobile(true)
    }

    // 监听窗口变化和设备旋转
    window.addEventListener('resize', updateDeviceStatus);
    window.addEventListener('orientationchange', updateDeviceStatus);

    return () => {
      window.removeEventListener('resize', updateDeviceStatus);
      window.removeEventListener('orientationchange', updateDeviceStatus);
    };
  }, []);

  return isMobile;
};

// 返回设备类型（移动/平板/桌面）
export const useDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  const [deviceType, setDeviceType] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateDeviceType = () => {
      setDeviceType(getDeviceType());
    };

    // 初始检测
    updateDeviceType();

    // 监听变化
    window.addEventListener('resize', updateDeviceType);
    window.addEventListener('orientationchange', updateDeviceType);

    return () => {
      window.removeEventListener('resize', updateDeviceType);
      window.removeEventListener('orientationchange', updateDeviceType);
    };
  }, []);

  return deviceType;
};