import { getLocale } from '@/lib/i18n';

/** One control that flips to the other language. The label is written in the target language. */
export default function LocaleSwitch() {
  const locale = getLocale();
  const next = locale === 'ar' ? 'en' : 'ar';
  return (
    <form action="/api/locale" method="post">
      <button
        type="submit"
        name="locale"
        value={next}
        className="locale-btn"
        title={next === 'ar' ? 'التبديل إلى العربية' : 'Switch to English'}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <circle cx="8" cy="8" r="6" />
          <path d="M2 8h12M8 2c1.8 1.8 2.6 3.9 2.6 6S9.8 12.2 8 14C6.2 12.2 5.4 10.1 5.4 8S6.2 3.8 8 2z" />
        </svg>
        {next === 'ar' ? 'العربية' : 'EN'}
      </button>
    </form>
  );
}
