import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'fra.cloud.appwrite.io', 
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'cloud.appwrite.io', 
        port: '',
      },
      
    ],
  },
};

export default nextConfig;