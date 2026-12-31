import type { Metadata } from 'next';
import './globals.css';
import { AppStoreProvider } from '@/components/providers/AppStoreProvider';
import { I18nProvider } from '@/i18n/provider';
import { ToastContainer } from '@/components/common/CommonUI';

export const metadata: Metadata = {
  title: {
    default: 'G NEWS 24 UK AND UP | Latest News from Uttar Pradesh, Uttarakhand, India & World',
    template: '%s | G NEWS 24 UK AND UP',
  },
  description:
    'Trusted bilingual (Hindi & English) regional digital news portal covering all 75 Uttar Pradesh and 13 Uttarakhand districts, Live TV broadcasts, national, international, politics, crime, education, sports, and business news.',
  openGraph: {
    title: 'G NEWS 24 UK AND UP',
    description: 'Fastest & Most Trusted Bilingual Regional News & Live Broadcasts from UP, Uttarakhand, India & World.',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-[#F5F7FB] text-[#101828]">
        <I18nProvider>
          <AppStoreProvider>
            {children}
            <ToastContainer />
          </AppStoreProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
