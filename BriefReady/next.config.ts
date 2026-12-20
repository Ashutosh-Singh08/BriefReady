import type { NextConfig } from 'next';

const config: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  outputFileTracingExcludes: { '/*': ['./.data/**/*'] },
  async headers() {
    return [
      {
        source: '/review/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
  devIndicators: false,
  allowedDevOrigins: ['*.localhost'],
  experimental: { cpus: 2 },
};
export default config;
