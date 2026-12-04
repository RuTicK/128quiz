import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BANNERS } from '../data/banners';

function BannerItem({ item, width, height, eager = true }) {
  const desktopSrc = item.imageUrl?.trim();
  const mobileSrc = item.mobileImageUrl?.trim() || desktopSrc;
  const hasLink = Boolean(item.linkUrl?.trim());

  const imageNode = (
    <picture className="block w-full">
      {mobileSrc !== desktopSrc && (
        <source media="(max-width: 639px)" srcSet={mobileSrc} />
      )}
      <img
        src={desktopSrc}
        alt={item.alt || 'Banner'}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        className="mx-auto block h-auto max-h-[200px] w-full max-w-[1920px] object-contain"
      />
    </picture>
  );

  if (!hasLink) return imageNode;

  return (
    <a
      href={item.linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block w-full focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-inset"
    >
      {imageNode}
    </a>
  );
}

export default function AdBanner({ slot = 'top', className = '' }) {
  const config = BANNERS[slot];
  const items = Array.isArray(config?.items)
    ? config.items.filter((it) => Boolean(it?.imageUrl?.trim()))
    : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = items.length;
  const autoPlayMs = config?.autoPlayMs || 5000;

  useEffect(() => {
    if (count <= 1 || isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [count, isPaused, autoPlayMs]);

  if (!config || !config.enabled || count === 0) return null;

  const safeIndex = activeIndex % count;
  const activeItem = items[safeIndex];

  return (
    <aside
      aria-label={config.alt || 'Top Banner'}
      style={{ backgroundColor: config.bgColor || '#043e74' }}
      className={`w-full overflow-hidden no-print ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="group relative w-full">
        <BannerItem
          item={activeItem}
          width={config.width || 1920}
          height={config.height || 200}
          eager
        />

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="แบนเนอร์ก่อนหน้า"
              onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
              className="absolute left-2 top-1/2 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm ring-1 ring-slate-200/80 transition hover:bg-white sm:flex sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="แบนเนอร์ถัดไป"
              onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
              className="absolute right-2 top-1/2 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm ring-1 ring-slate-200/80 transition hover:bg-white sm:flex sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
