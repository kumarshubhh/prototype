import type { Metadata } from 'next';
import './globals.css';
import { AppStoreProvider } from '@/components/providers/AppStoreProvider';
import { ToastContainer } from '@/components/common/CommonUI';

export const metadata: Metadata = {
  title: {
    default: 'E NEWS 24 UK AND UP | Latest News from Uttar Pradesh, Uttarakhand, India & World',
    template: '%s | E NEWS 24 UK AND UP',
  },
  description:
    'Trusted regional digital news portal covering all 75 Uttar Pradesh and 13 Uttarakhand districts, national, international, politics, crime, education, sports, and business news.',
  openGraph: {
    title: 'E NEWS 24 UK AND UP',
    description: 'Fastest & Most Trusted Regional News from UP, Uttarakhand, India & World.',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-[#F5F7FB] text-[#101828]">
        <AppStoreProvider>
          {children}
          <ToastContainer />
        </AppStoreProvider>
      </body>
    </html>
  );
}
