import { ArticleListClient } from '@/components/news/ArticleListClient';

export default function NationalPage() {
  return (
    <ArticleListClient
      title="National News (देश)"
      subtitle="Parliament, policy, economy, sports, and major stories across India."
      stateFilter="NATIONAL"
      accent="#1E3A8A"
    />
  );
}
