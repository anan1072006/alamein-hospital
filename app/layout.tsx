import type { Metadata } from 'next';
import './globals.css';
import { getTheme } from '@/lib/theme';
import { getLocale } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'Alamein Hospital — Patient-Centered Care Quality Improvement Platform',
  description: 'Clinic queue booking, walk-in registration, payments, feedback, complaints and quality improvement.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = getTheme();
  const locale = getLocale();
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} data-theme={theme}>
      <body>{children}</body>
    </html>
  );
}
