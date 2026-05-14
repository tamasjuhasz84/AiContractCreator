/** @type {import('next').NextConfig} */
const nextConfig = {
  // Strict Mode kikapcsolva — fejlesztésben dupla API requestet okozna (Gemini quota)
  reactStrictMode: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
