import toast from 'react-hot-toast';

/**
 * 统一的消息提示工具
 * 使用 react-hot-toast 替代 antd 的 message
 */

export const showSuccess = (message: string, duration?: number) => {
  return toast.success(message, {
    duration: duration || 3000,
  });
};

export const showError = (message: string, duration?: number) => {
  return toast.error(message, {
    duration: duration || 4000,
  });
};

export const showWarning = (message: string, duration?: number) => {
  return toast(message, {
    icon: '⚠️',
    duration: duration || 4000,
  });
};

export const showInfo = (message: string, duration?: number) => {
  return toast(message, {
    icon: 'ℹ️',
    duration: duration || 3000,
  });
};

export const showLoading = (message: string) => {
  return toast.loading(message);
};

export const dismissToast = (toastId: string) => {
  toast.dismiss(toastId);
};

export const dismissAllToasts = () => {
  toast.dismiss();
};

/**
 * 测试所有 toast 类型的函数
 * 用于检查动画和样式是否正常工作
 */
export const testAllToasts = () => {
  // 清除现有的 toast
  dismissAllToasts();
  
  // 依次显示不同类型的 toast
  setTimeout(() => showSuccess('成功消息 - 操作已完成！'), 500);
  setTimeout(() => showError('错误消息 - 操作失败，请重试'), 1500);
  setTimeout(() => showWarning('警告消息 - 请注意检查输入'), 2500);
  setTimeout(() => showInfo('提示消息 - 这是一条信息'), 3500);
  
  // 显示加载消息，3秒后自动关闭
  setTimeout(() => {
    const loadingId = showLoading('正在处理请求...');
    setTimeout(() => {
      dismissToast(loadingId);
      showSuccess('处理完成！');
    }, 3000);
  }, 4500);
};

// 默认导出原生 toast 以便需要时使用
export default toast; 