import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
  },
  experimental: {
    reactDebugChannel: false,
  },
};

export default nextConfig;
