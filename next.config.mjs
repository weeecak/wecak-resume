/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  devIndicators: { position: 'top-right' },
  ...(process.env.NODE_ENV === 'development' && {
    experimental: { serverActions: { bodySizeLimit: '18mb' } },
  }),
  async headers() {
    return [{
      // Files in /media include a content hash, so updates get a new URL.
      source: '/media/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }];
  },
};

export default nextConfig;
