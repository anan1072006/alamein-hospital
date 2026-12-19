import { cookies } from 'next/headers';

export type Theme = 'light' | 'dark';
export const THEME_COOKIE = 'theme';

/** The theme is a cookie, so it survives reloads and every page renders in it on the server. */
export function getTheme(): Theme {
  const value = cookies().get(THEME_COOKIE)?.value;
  return value === 'dark' ? 'dark' : 'light';
}
