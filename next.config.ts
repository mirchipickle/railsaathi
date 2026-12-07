import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/alternatives": ["./data/processed/*.json"],
  },
  outputFileTracingExcludes: {
    "*": ["./data/raw/**"],
  },
};

export default nextConfig;
