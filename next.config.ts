import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["@carbon/react", "@carbon/charts-react"],
  },
  sassOptions: {
    includePaths: ["./node_modules"],
    silenceDeprecations: ["legacy-js-api", "mixed-decls", "global-builtin"],
  },
  transpilePackages: ["@carbon/react", "@carbon/charts-react", "@carbon/charts"],
};

export default nextConfig;
