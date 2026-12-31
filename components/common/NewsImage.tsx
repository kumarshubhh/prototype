'use client';

import React, { useState } from 'react';

export function NewsImage({
  src,
  alt,
  fallbackSrc = '/images/art-studio.svg',
  className = '',
}: {
  src?: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = !failed && src ? src : fallbackSrc;

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={`object-cover ${className}`}
    />
  );
}
