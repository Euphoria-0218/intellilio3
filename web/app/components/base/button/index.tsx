import React from'react';

// 定义 Button 组件的 props 类型
type ButtonProps = {
    type?: "button" | "submit" | "reset"
    variant?: 'primary' |'secondary' | 'tertiary' | 'ghost'
    onClick?: () => void
    tabIndex?: number
    disabled?: boolean
    className?: string
    children: React.ReactNode
};

const Button: React.FC<ButtonProps> = ({
  type = 'button',
  variant = 'primary',
  onClick,
  tabIndex,
  disabled = false,
  className = '',
  children
}) => {
  const variantClasses = {
    primary: 'bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-4 rounded',
    secondary: 'bg-gray-500 hover:bg-gray-600 text-white',
    tertiary: 'border border-gray-300 hover:bg-gray-100 text-gray-700 font-bold py-1 px-4 rounded',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700 font-bold py-2 px-4 rounded'
  };

  const baseClasses = 'px-4 py-1 transition duration-300 ease-in-out'

  // 定义禁用状态的样式
  const disabledClasses = 'opacity-50 cursor-not-allowed'

  const finalClasses = `${baseClasses} ${variantClasses[variant] || variantClasses.primary} ${className} ${disabled ? disabledClasses : ''}`;

  return (
    <button
      type={type}
      onClick={onClick}
      tabIndex={tabIndex}
      disabled={disabled}
      className={finalClasses}
    >
      {children}
    </button>
  );
};

export default Button