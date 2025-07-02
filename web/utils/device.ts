// utils/device.ts

// Screen size breakpoints (can be adjusted as needed)
const MOBILE_MAX_WIDTH = 767;
const TABLET_MIN_WIDTH = 768;
const TABLET_MAX_WIDTH = 1023;

export const isMobileDevice = (): boolean => {
  if (typeof window === 'undefined') return false; // SSR fallback
  
  // Check screen width first as it's more reliable
  const screenWidth = document.documentElement.clientWidth;
  if (screenWidth <= MOBILE_MAX_WIDTH) return true;
  
  // Fallback to user agent detection for cases where screen is resized
  return /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

export const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  if (typeof window === 'undefined') return 'desktop'; // SSR fallback
  
  const userAgent = navigator.userAgent;
  const screenWidth = document.documentElement.clientWidth;
  
  // Check by screen width first
  if (screenWidth <= MOBILE_MAX_WIDTH) return 'mobile';
  if (screenWidth >= TABLET_MIN_WIDTH && screenWidth <= TABLET_MAX_WIDTH) return 'tablet';
  
  // Fallback to user agent detection
  const isTablet = /tablet|iPad|Nexus 9/i.test(userAgent);
  const isMobile = /mobile|iPhone|Android|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  
  if (isTablet) return 'tablet';
  if (isMobile) return 'mobile';
  
  return 'desktop';
};

// Additional utility that might be helpful
export const getScreenSizeCategory = (): 'xs' | 'sm' | 'md' | 'lg' | 'xl' => {
  if (typeof window === 'undefined') return 'lg'; // SSR fallback
  
  const width = window.innerWidth;
  if (width < 576) return 'xs';
  if (width < 768) return 'sm';
  if (width < 992) return 'md';
  if (width < 1200) return 'lg';
  return 'xl';
};