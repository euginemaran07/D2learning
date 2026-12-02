import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { resolveMediaVariant } from '../lib/media';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  sizes?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
  sizes = '(max-width: 768px) 100vw, 50vw',
}) => {
  const [hasError, setHasError] = useState(false);
  const variant = resolveMediaVariant(src);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#eaf5ee] via-[#f3fbf6] to-[#fff5ee] dark:from-[#0a291c] dark:to-[#04140d] text-[#0a3826] dark:text-emerald-200 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-11 h-11 rounded-xl bg-white/90 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shadow-xs mb-2.5">
          <BookOpen className="w-5 h-5" />
        </div>
        <span className="text-xs font-bold max-w-[200px] leading-snug">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={variant.src}
      srcSet={variant.srcSet || undefined}
      sizes={variant.srcSet ? sizes : undefined}
      width={variant.width}
      height={variant.height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
