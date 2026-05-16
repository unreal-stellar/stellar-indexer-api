/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL:
      process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000",
    NEXT_PUBLIC_WS_URL:
      process.env["NEXT_PUBLIC_WS_URL"] ?? "ws://localhost:3001",
    NEXT_PUBLIC_GRAPHQL_URL:
      process.env["NEXT_PUBLIC_GRAPHQL_URL"] ?? "http://localhost:3000/graphql",
  },
};

export default nextConfig;
