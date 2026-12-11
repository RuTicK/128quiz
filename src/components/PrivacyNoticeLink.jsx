import { getPrivacyNoticeUrl } from '../utils/privacy';

export default function PrivacyNoticeLink({
  prefixText = '',
  linkText = 'ประกาศความเป็นส่วนตัว (Privacy Notice)',
  className = '',
  linkClassName = 'font-medium text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800',
}) {
  const href = getPrivacyNoticeUrl();
  if (!href) return null;

  return (
    <span className={className}>
      {prefixText}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
      >
        {linkText}
      </a>
    </span>
  );
}
