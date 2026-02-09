/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // pdfjs-dist uses canvas for Node.js environments — not needed in browser
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
