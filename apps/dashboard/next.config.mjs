/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@stellar-indexer/sdk", "@stellar-indexer/shared"],
  env: {
    NEXT_PUBLIC_API_URL:
      process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000",
    NEXT_PUBLIC_WS_URL:
      process.env["NEXT_PUBLIC_WS_URL"] ?? "ws://localhost:3001",
  },
};

export default nextConfig;
