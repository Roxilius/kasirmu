import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Output mandiri untuk Docker image ramping (server + node_modules minimal).
  output: "standalone",
  // Wajib di monorepo: telusuri file dari root workspace agar paket @kasirmu/* ikut.
  outputFileTracingRoot: path.join(__dirname, "../../"),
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
