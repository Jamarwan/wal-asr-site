/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ['169.254.83.107'],
  images: { formats: ['image/avif', 'image/webp'] },
  // Le site est un dépôt autonome : sa racine est ce dossier.
  turbopack: {
    root: import.meta.dirname,
    resolveAlias: {
      'react-native': './src/stubs/react-native.ts',
      'react-native-svg': './src/stubs/react-native-svg.ts',
      '@react-native-async-storage/async-storage': './src/stubs/async-storage.ts',
      geomagnetism: './src/stubs/empty.ts',
    },
  },
  webpack(config) {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      geomagnetism: false,
      'react-native': false,
      'react-native-svg': false,
      '@react-native-async-storage/async-storage': false,
    };
    return config;
  },
};
export default nextConfig;
