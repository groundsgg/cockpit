import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["cockpit.grounds.services"],
};

export default nextConfig;
