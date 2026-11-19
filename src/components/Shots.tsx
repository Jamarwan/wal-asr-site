import Image from 'next/image';
import type { Locale } from '@/i18n/config';

export function Shot({ src, alt, small }: { src: string; alt: string; small?: boolean }) {
  return (
    <div className={`shot${small ? ' small' : ''}`}>
      <Image src={src} alt={alt} width={720} height={1600} sizes="220px" />
    </div>
  );
}

export function AppGallery({ locale, count = 8, alt }: { locale: Locale; count?: number; alt: string }) {
  return (
    <div className="gallery" tabIndex={0} aria-label={alt}>
      {Array.from({ length: count }, (_, i) => (
        <Shot key={i} src={`/shots/${locale}/app/sc_${i + 1}.png`} alt={`${alt} ${i + 1}`} />
      ))}
    </div>
  );
}

export function WidgetGallery({ locale, alt }: { locale: Locale; alt: string }) {
  return (
    <div className="gallery" tabIndex={0} aria-label={alt}>
      {[1, 2, 3, 4].map((i) => (
        <Shot key={i} small src={`/shots/${locale}/widgets/sc_1_${i}.png`} alt={`${alt} ${i}`} />
      ))}
    </div>
  );
}
