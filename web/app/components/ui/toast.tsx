'use client'
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Toaster as HotToaster } from 'react-hot-toast';

/**
 * 封装好的 Toast 组件
 * 使用 Portal 确保渲染在正确位置，显示在所有元素之上
 */
export const Toast = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  // 创建专门的toast容器
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.style.cssText = `
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      pointer-events: none !important;
      z-index: 999999 !important;
    `;
    document.body.appendChild(toastContainer);
  }

  return createPortal(
    <HotToaster
      position="top-right"
      reverseOrder={false}
      toastOptions={{
        style: {
          pointerEvents: 'auto',
        }
      }}

    />,
    toastContainer
  );
};

export default Toast; 