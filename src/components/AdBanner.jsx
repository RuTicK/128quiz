import { useEffect, useState } from 'react';
import { Megaphone, ChevronLeft, ChevronRight } from 'lucide-react';
import { BANNERS } from '../data/banners';

const VARIANT_CLASSES = {
  top: {
    wrapper: 'w-full border-b border-slate-200/80 bg-white/95 no-print',
    inner: 'mx-auto max-w-5xl px-3 py-2 sm:px-6 lg:px-8',
    img: 'mx-auto h-auto max-h-[96px] sm:max-h-[135px] w-full rounded-xl object-contain',
    placeholder: 'min-h-[68px] sm:min-h-[88px]',
  },
  bottom: {
    wrapper: 'w-full border-t border-slate-200/80 bg-white no-print',
    inner: 'mx-auto max-w-5xl px-3 py-3 sm:px-6 sm:py-4 lg:px-8',
    img: 'mx-auto h-auto max-h-[110px] sm:max-h-[150px] w-full rounded-xl object-contain',
    placeholder: 'min-h-[84px] sm:min-h-[110px]',
  },
  pdf: {
    wrapper: 'w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 print:p-4',
    inner: 'w-full',
    img: 'mx-auto h-auto w-full rounded-xl border border-slate-200/80 object-contain print:max-h-[125px]',
    placeholder: 'min-h-[96px] sm:min-h-[120px]',
  },
};

function BannerItem({ item, imgClass, badgeText, eager = false }) {
  const desktopSrc = item.imageUrl?.trim();
  const mobileSrc = item.mobileImageUrl?.trim() || desktopSrc;
  const hasLink = Boolean(item.linkUrl?.trim());

  const imageNode = (
    <div className="relative overflow-hidden rounded-xl bg-slate-50">
      <picture>
        {mobileSrc !== desktopSrc && (
          <source media="(max-width: 639px)" srcSet={mobileSrc} />
        )}
        <img
          src={desktopSrc}
          alt={item.alt || 'Banner'}
          loading={eager ? 'eager' : 'lazy'}
          className={imgClass}
        />
      </picture>

      {badgeText && (
        <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-slate-900/65 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
          {badgeText}
        </span>
      )}
    </div>
  );

  if (!hasLink) return imageNode;

  return (
    <a
      href={item.linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
    >
      {imageNode}
    </a>
  );
}

export default function AdBanner({ slot = 'top', className = '' }) {
  const config = BANNERS[slot];
  const items = Array.isArray(config?.items)
    ? config.items.filter((it) => Boolean(it?.imageUrl?.trim()))
    : config?.imageUrl?.trim()
    ? [
        {
          id: slot,
          imageUrl: config.imageUrl,
          mobileImageUrl: config.mobileImageUrl,
          linkUrl: config.linkUrl,
          alt: config.alt,
        },
      ]
    : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = items.length;
  const autoPlayMs = config?.autoPlayMs || 5000;

  useEffect(() => {
    if (slot === 'pdf' || count <= 1 || isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [slot, count, isPaused, autoPlayMs]);

  if (!config || !config.enabled) return null;
  if (count === 0 && !config.showPlaceholder) return null;

  const styles = VARIANT_CLASSES[slot] || VARIANT_CLASSES.top;

  // Placeholder when no images configured
  if (count === 0) {
    return (
      <aside aria-label={config.alt || `Ad banner ${slot}`} className={`${styles.wrapper} ${className}`}>
        <div className={styles.inner}>
          <div
            className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/90 px-4 py-3 text-center sm:flex-row sm:gap-3 ${styles.placeholder}`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 sm:text-sm">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                <Megaphone className="h-3.5 w-3.5" />
              </span>
              <span>{config.placeholderTitle}</span>
            </div>
            <span className="text-[11px] text-slate-500">{config.recommendedSize}</span>
          </div>
        </div>
      </aside>
    );
  }

  // Static stack for PDF report (all banners visible cleanly in PDF & Result page)
  if (slot === 'pdf') {
    return (
      <aside aria-label={config.alt || 'PDF Banners'} className={`${styles.wrapper} ${className}`}>
        <div className={styles.inner}>
          {config.sectionTitle && (
            <h3 className="mb-3 text-sm font-bold text-slate-800 sm:text-base">
              {config.sectionTitle}
            </h3>
          )}
          <div className="space-y-3 print:space-y-2.5">
            {items.map((item, idx) => (
              <div key={item.id || idx} className="print-break-inside-avoid">
                <BannerItem
                  item={item}
                  imgClass={styles.img}
                  badgeText={config.badgeText}
                />
              </div>
            ))}
          </div>
        </div>
      </aside>
    );
  }

  // Carousel / single banner for Top & Bottom web slots
  const safeIndex = activeIndex % count;
  const activeItem = items[safeIndex];

  return (
    <aside
      aria-label={config.alt || `Ad banner ${slot}`}
      className={`${styles.wrapper} ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.inner}>
        <div className="group relative">
          <BannerItem
            item={activeItem}
            imgClass={styles.img}
            badgeText={config.badgeText}
            eager={slot === 'top'}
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

        {count > 1 && (
          <div className="mt-1.5 flex items-center justify-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={item.id || idx}
                type="button"
                aria-label={`แสดงแบนเนอร์ที่ ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === safeIndex
                    ? 'w-5 bg-brand-600'
                    : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
