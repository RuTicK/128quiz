import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BANNERS } from '../data/banners';
import { trackEvent } from '../utils/analytics';

function isSafeHttpsUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https:\/\/[^\s]+$/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function resolveBannerLink(item) {
  const runtimeLinks =
    typeof window !== 'undefined' ? window.__APP_CONFIG__?.BANNER_LINKS : null;

  const candidates = [
    item?.id && runtimeLinks && typeof runtimeLinks === 'object' ? runtimeLinks[item.id] : '',
    item?.linkKey && runtimeLinks && typeof runtimeLinks === 'object'
      ? runtimeLinks[item.linkKey]
      : '',
    item?.linkUrl || '',
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return isSafeHttpsUrl(candidate) ? candidate.trim() : '';
    }
  }
  return '';
}

function BannerSlide({ item, defaultBgColor, width, height, eager = false, onLinkClick }) {
  const desktopSrc = item.imageUrl?.trim();
  const mobileSrc = item.mobileImageUrl?.trim() || desktopSrc;
  const safeLink = resolveBannerLink(item);
  const slideBg = item.bgColor || defaultBgColor || '#043e74';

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
        draggable={false}
        className="mx-auto block h-auto max-h-[200px] w-full max-w-[1920px] select-none object-contain"
      />
    </picture>
  );

  return (
    <div
      style={{ backgroundColor: slideBg }}
      className="w-full shrink-0"
    >
      {safeLink ? (
        <a
          href={safeLink}
          target="_blank"
          rel="noopener noreferrer sponsored"
          aria-label={item.alt || 'เปิดลิงก์แบนเนอร์'}
          onClick={(e) => {
            if (onLinkClick) onLinkClick(e);
            if (!e.defaultPrevented) {
              trackEvent('banner_click', { banner_id: item.id || item.linkKey || 'unknown' });
            }
          }}
          className="block w-full cursor-pointer transition-opacity hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-inset"
        >
          {imageNode}
        </a>
      ) : (
        imageNode
      )}
    </div>
  );
}

export default function AdBanner({ slot = 'top', className = '' }) {
  const config = BANNERS[slot];
  const items = Array.isArray(config?.items)
    ? config.items.filter((it) => Boolean(it?.imageUrl?.trim()))
    : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);
  const didSwipeRef = useRef(false);

  const count = items.length;
  const autoPlayMs = config?.autoPlayMs || 5000;

  const isPdfSlot = slot.startsWith('pdf');

  useEffect(() => {
    if (isPdfSlot || count <= 1 || isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [isPdfSlot, count, isPaused, autoPlayMs]);

  if (!config || !config.enabled || count === 0) return null;

  // Static single banner for Result page & downloadable PDF (pdfTop / pdfMiddle / pdfBottom)
  if (isPdfSlot) {
    const pdfItem = items[0];
    return (
      <aside
        aria-label={config.alt || 'PDF Banner'}
        className={`w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm print:rounded-xl print-break-inside-avoid ${className}`}
      >
        <BannerSlide
          item={pdfItem}
          defaultBgColor={config.bgColor}
          width={config.width || 1920}
          height={config.height || 200}
          eager
        />
      </aside>
    );
  }

  const safeIndex = activeIndex % count;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  const handleTouchStart = (e) => {
    if (count <= 1) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
    didSwipeRef.current = false;
    setIsPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (count <= 1 || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      didSwipeRef.current = true;
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const handleSlideLinkClick = (e) => {
    if (didSwipeRef.current) {
      e.preventDefault();
      didSwipeRef.current = false;
    }
  };

  return (
    <aside
      aria-label={config.alt || 'Top Banner Slider'}
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      style={{ backgroundColor: config.bgColor || '#043e74' }}
      className={`group relative w-full overflow-hidden no-print ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Horizontal Sliding Track */}
      <div
        className="flex w-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {items.map((item, idx) => (
          <BannerSlide
            key={item.id || idx}
            item={item}
            defaultBgColor={config.bgColor}
            width={config.width || 1920}
            height={config.height || 200}
            eager={idx === 0}
            onLinkClick={handleSlideLinkClick}
          />
        ))}
      </div>

      {/* Slider Controls (shown automatically when 2+ banners are configured) */}
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="แบนเนอร์ก่อนหน้า"
            onClick={goPrev}
            className="absolute left-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md ring-1 ring-slate-200/80 transition hover:bg-white sm:flex sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label="แบนเนอร์ถัดไป"
            onClick={goNext}
            className="absolute right-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md ring-1 ring-slate-200/80 transition hover:bg-white sm:flex sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="flex justify-center py-1 sm:pointer-events-none sm:absolute sm:inset-x-0 sm:bottom-1.5 sm:py-0">
            <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-slate-950/35 px-2.5 py-1 backdrop-blur-sm">
              {items.map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  aria-label={`ไปยังแบนเนอร์ที่ ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIndex
                      ? 'w-5 bg-white'
                      : 'w-1.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
