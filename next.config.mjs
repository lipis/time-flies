/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep "next dev" from adding an AGENTS.md to the repo
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The link preview image reads its fonts from disk
  outputFileTracingIncludes: {
    "/api/og": ["./assets/fonts/*.woff"],
  },
};

export default nextConfig;
