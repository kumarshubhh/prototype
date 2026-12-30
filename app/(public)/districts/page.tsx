import type { Metadata } from 'next';
import { DistrictExplorerClient } from '@/components/news/DistrictExplorerClient';

export const metadata: Metadata = {
  title: 'All 88 Districts — Uttar Pradesh (75) & Uttarakhand (13)',
  description: 'Searchable district directory covering every district in Uttar Pradesh and Uttarakhand.',
};

export default function DistrictsPage() {
  return <DistrictExplorerClient />;
}
