/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  assetPrefix: process.env.NODE_ENV === 'production' ? '/dziś/' : '',
  basePath: process.env.NODE_ENV === 'production' ? '/dziś' : '',
}

export default nextConfig
