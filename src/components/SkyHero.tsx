'use client';

import React from 'react';
import DynamicSkyBanner, { type DynamicSkyBannerProps } from './DynamicSkyBanner';

export default function SkyHero({
  children,
  defaultBannerId = 'bg-1',
  showControls = true,
  className = '',
  locale,
}: {
  children: React.ReactNode;
  defaultBannerId?: DynamicSkyBannerProps['defaultBannerId'];
  showControls?: boolean;
  className?: string;
  locale?: DynamicSkyBannerProps['locale'];
}) {
  return (
    <DynamicSkyBanner
      defaultBannerId={defaultBannerId}
      showControls={showControls}
      className={className}
      locale={locale}
    >
      {children}
    </DynamicSkyBanner>
  );
}
