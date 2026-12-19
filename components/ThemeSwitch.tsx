import { getTheme } from '@/lib/theme';
import { getLocale, translate } from '@/lib/i18n';

/** Server-rendered switch: the choice is a cookie, so it survives reloads and every page. */
export default function ThemeSwitch({ dark }: { dark?: boolean }) {
  const theme = dark ? 'dark' : getTheme();
  const locale = getLocale();
  const tr = (k: string) => translate(locale, k);
  return (
    <form action="/api/theme" method="post" className="theme-switch">
      <button type="submit" name="theme" value="light" aria-pressed={theme === 'light'}>
        {tr('ui.light')}
      </button>
      <button type="submit" name="theme" value="dark" aria-pressed={theme === 'dark'}>
        {tr('ui.dark')}
      </button>
    </form>
  );
}
