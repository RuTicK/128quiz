import { Megaphone, ExternalLink } from 'lucide-react';
import { BANNERS } from '../data/banners';

const VARIANT_CLASSES = {
  top: {
    wrapper: 'w-full border-b border-slate-200/80 bg-white/95 no-print',
    inner: 'mx-auto max-w-7xl px-3 py-2 sm:px-6 lg:px-8',
    img: 'mx-auto h-auto max-h-[90px] sm:max-h-[120px] w-full rounded-xl object-contain',
    placeholder: 'min-h-[68px] sm:min-h-[88px]',
  },
  bottom: {
    wrapper: 'w-full border-t border-slate-200/80 bg-white no-print',
    inner: 'mx-auto max-w-7xl px-3 py-4 sm:px-6 lg:px-8',
    img: 'mx-auto h-auto max-h-[110px] sm:max-h-[150px] w-full rounded-xl object-contain',
    placeholder: 'min-h-[84px] sm:min-h-[110px]',
  },
  pdf: {
    wrapper: 'w-full print-break-inside-avoid',
    inner: 'w-full',
    img: 'mx-auto h-auto max-h-[140px] sm:max-h-[180px] w-full rounded-2xl border border-slate-200 object-contain print:max-h-[150px] print:rounded-xl',
    placeholder: 'min-h-[96px] sm:min-h-[120px]',
  },
};

export default function AdBanner({ slot = 'top', className = '' }) {
  const config = BANNERS[slot];
  if (!config || !config.enabled) return null;

  const hasImage = Boolean(config.imageUrl?.trim());
  if (!hasImage && !config.showPlaceholder) return null;

  const styles = VARIANT_CLASSES[slot] || VARIANT_CLASSES.top;
  const hasLink = Boolean(config.linkUrl?.trim());
  const desktopSrc = config.imageUrl?.trim();
  const mobileSrc = config.mobileImageUrl?.trim() || desktopSrc;

  const renderImageBanner = () => (
    <div className="relative overflow-hidden rounded-xl sm:rounded-2xl">
      <picture>
        {mobileSrc !== desktopSrc && (
          <source media="(max-width: 639px)" srcSet={mobileSrc} />
        )}
        <img
          src={desktopSrc}
          alt={config.alt || 'Banner'}
          loading={slot === 'top' ? 'eager' : 'lazy'}
          className={styles.img}
        />
      </picture>

      {config.badgeText && (
        <span className="pointer-events-none absolute right-2 top-2 rounded-md bg-slate-900/65 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
          {config.badgeText}
        </span>
      )}
    </div>
  );

  const renderPlaceholder = () => (
    <div
      className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/90 px-4 py-3 text-center transition hover:border-brand-300 hover:bg-brand-50/30 sm:flex-row sm:gap-3 ${styles.placeholder}`}
    >
      <div className="flex items-center gap-2 text-xs font-bold text-slate-600 sm:text-sm">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
          <Megaphone className="h-3.5 w-3.5" />
        </span>
        <span>{config.placeholderTitle}</span>
      </div>
      <span className="text-[11px] text-slate-500">
        {config.recommendedSize}
      </span>
    </div>
  );

  const content = hasImage ? renderImageBanner() : renderPlaceholder();

  return (
    <aside aria-label={config.alt || `Ad banner ${slot}`} className={`${styles.wrapper} ${className}`}>
      <div className={styles.inner}>
        {hasLink ? (
          <a
            href={config.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 rounded-xl"
          >
            {content}
            {hasImage && (
              <span className="sr-only">
                เปิดลิงก์โฆษณา <ExternalLink className="inline h-3 w-3" />
              </span>
            )}
          </a>
        ) : (
          content
        )}
      </div>
    </aside>
  );
}
