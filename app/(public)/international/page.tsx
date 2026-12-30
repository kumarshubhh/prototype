import { ArticleListClient } from '@/components/news/ArticleListClient';

export default function InternationalPage() {
  return (
    <ArticleListClient
      title="International News (विदेश)"
      subtitle="Global diplomacy, climate science, technology, and world economic updates."
      stateFilter="INTERNATIONAL"
      accent="#0E7490"
    />
  );
}
