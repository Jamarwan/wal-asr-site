/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { formats: ['image/avif', 'image/webp'] },
  // Le site est un dépôt autonome : sa racine est ce dossier.
  turbopack: { root: import.meta.dirname },
};
export default nextConfig;
