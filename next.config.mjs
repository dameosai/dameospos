/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NODE_ENV === "development" &&
  /^\d+$/.test(process.env.PORT) &&
  process.env.PORT !== "3000"
    ? { distDir: ".next-local-" + process.env.PORT }
    : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
