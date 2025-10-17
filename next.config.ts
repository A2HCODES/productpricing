import type { NextConfig } from "next";

const repo = 'A2HCODES.github.io';
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  basePath: `/${repo}`,
  assetPrefix: `/${repo}/`,
};

export default nextConfig;
