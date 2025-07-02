// 错误边界组件

import { Alert } from "antd";
import { Component } from "react";
import { ExclamationCircleOutlined } from "@ant-design/icons";
// 定义 ErrorBoundary 的 state 接口
interface ErrorBoundaryState {
  hasError: boolean;
}

// 错误边界组件
export class ErrorBoundary extends Component<React.PropsWithChildren<any>, ErrorBoundaryState> {
  constructor(props: React.PropsWithChildren<any>) {
    super(props);
    this.state = { hasError: false }; // 初始化 state
  }

  componentDidCatch() {
    this.setState({ hasError: true }); // 捕获错误并更新 state
    // Error handling
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-red-500 text-2xl flex align-middle justify-center">
            <Alert
              message='图表渲染错误'
              type='error'
              showIcon
              icon={<ExclamationCircleOutlined />}
          />
        </div>
      );
    }

    return this.props.children; // 正常渲染子组件
  }
}