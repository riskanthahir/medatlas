import DashboardClient from "@/components/dashboard-client";
import { getFeaturedTopics, getLibraryStats } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [featured, stats] = await Promise.all([getFeaturedTopics(6), getLibraryStats()]);
  return (
    <DashboardClient
      stats={stats}
      featured={featured.map((item) => ({
        slug: item.slug,
        title: item.title,
        subjectSlug: item.subjectSlug,
        subjectName: item.subjectName,
        subjectIcon: item.subjectIcon,
        summary: item.summary,
      }))}
    />
  );
}
