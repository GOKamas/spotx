import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Οι αποκωδικοποιητές εικόνων (WebAssembly) φορτώνονται όπως είναι, χωρίς bundling
  serverExternalPackages: ['@jsquash/webp', '@jsquash/png'],
  // Οι εικόνες-κάρτες (Open Graph) διαβάζουν fonts & εικόνες από τον δίσκο
  outputFileTracingIncludes: {
    '/**/opengraph-image*': [
      './src/assets/fonts/**',
      './public/xlogo.webp',
      './public/desktophero.webp',
      './public/games/**',
      './node_modules/@jsquash/**/*.wasm',
    ],
    '/pwa-icon/*': ['./public/xlogo.webp', './node_modules/@jsquash/**/*.wasm'],
    '/apple-icon*': ['./public/xlogo.webp', './node_modules/@jsquash/**/*.wasm'],
  },
  // Ο service worker (app) πρέπει να ελέγχεται πάντα για νέα έκδοση
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
        ],
      },
    ];
  },
  images: {
    // Στο Vercel οι εικόνες βελτιστοποιούνται κανονικά. Στον υπολογιστή σου σερβίρονται όπως είναι,
    // γιατί η βιβλιοθήκη "sharp" στα Windows έχει πρόβλημα και οι εικόνες δεν φόρτωναν.
    unoptimized: !process.env.VERCEL,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
