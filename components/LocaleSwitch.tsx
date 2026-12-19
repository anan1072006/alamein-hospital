import { getLocale } from '@/lib/i18n';

/** One button that flips to the other language. The label is written in the target language. */
export default function LocaleSwitch() {
  const locale = getLocale();
  const next = locale === 'ar' ? 'en' : 'ar';
  return (
    <form action="/api/locale" method="post">
      <button
        type="submit"
        name="locale"
        value={next}
        className="btn secondary small"
        style={{ minWidth: 86 }}
        title={next === 'ar' ? 'التبديل إلى العربية' : 'Switch to English'}
      >
        {next === 'ar' ? 'العربية' : 'English'}
      </button>
    </form>
  );
}
