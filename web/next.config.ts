import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false, // 禁用源映射
  compress: true, // 启用压缩
  allowedDevOrigins: ['http://127.0.0.1:3123', 'http://localhost:3123'],
  output: 'standalone',
  async redirects() {
    return [
      {
        source: '/',
        destination: '/auth/login',
        permanent: true,
      },
    ]
  },
};

export default nextConfig;