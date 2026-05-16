/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL:
      process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000",
    NEXT_PUBLIC_BULL_BOARD_URL:
      process.env["NEXT_PUBLIC_BULL_BOARD_URL"] ??
      "http://localhost:3000/admin/queues",
  },
};

export default nextConfig;
