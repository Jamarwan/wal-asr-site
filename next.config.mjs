/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { formats: ['image/avif', 'image/webp'] },
  // Le site est un dépôt autonome : sa racine est ce dossier.
  turbopack: {
    root: import.meta.dirname,
    // geomagnetism est utilisé dans l'app mobile uniquement — absent et inutile ici.
    resolveAlias: { geomagnetism: { browser: './src/shared/geomagnetism-stub.js' } },
  },
  webpack(config) {
    config.resolve.fallback = { ...config.resolve.fallback, geomagnetism: false };
    return config;
  },
};
export default nextConfig;
