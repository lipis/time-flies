/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The link preview image reads its fonts from disk
  outputFileTracingIncludes: {
    "/api/og": ["./assets/fonts/*.woff"],
  },
};

export default nextConfig;
