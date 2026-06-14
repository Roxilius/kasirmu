import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Shared workspace packages dikirim sebagai raw TS dan di-transpile di sini.
  transpilePackages: [
    "@kasirmu/types",
    "@kasirmu/constants",
    "@kasirmu/calc",
    "@kasirmu/format",
    "@kasirmu/contracts",
    "@kasirmu/theme",
  ],
};

export default nextConfig;
