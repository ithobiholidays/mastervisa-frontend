/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'be.mastervisaku.com',
        port: '', // Port backend Anda
        pathname: '/uploads/**', // Izinkan akses ke folder uploads
      },
    ],
  },
};

export default nextConfig;