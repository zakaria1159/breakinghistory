import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    // Ignore esbuild binaries
    config.externals = config.externals || [];
    config.externals.push({
      '@esbuild/darwin-x64': 'commonjs @esbuild/darwin-x64',
      '@esbuild/linux-x64': 'commonjs @esbuild/linux-x64',
      '@esbuild/win32-x64': 'commonjs @esbuild/win32-x64',
    });

    // Handle .md files
    config.module.rules.push({
      test: /\.md$/,
      use: 'raw-loader',
    });

    return config;
  },
  // Disable static optimization for API routes that use Remotion
  experimental: {
    serverComponentsExternalPackages: ['@remotion/bundler', '@remotion/renderer'],
  },
};

export default nextConfig;