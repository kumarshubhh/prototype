import type { Metadata } from 'next';
import { HomepageClient } from '@/components/news/HomepageClient';

export const metadata: Metadata = {
  title: 'G NEWS 24 UK AND UP | Latest Regional, National & World News',
  description:
    'Live headlines and verified journalism across all 75 Uttar Pradesh and 13 Uttarakhand districts.',
};

export default function HomePage() {
  return <HomepageClient />;
}
