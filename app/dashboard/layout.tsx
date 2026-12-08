import { getSession } from "@/lib/dal";
import { getUserGalleries } from "@/lib/db/gallery";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  const userGalleries = (await getUserGalleries()) ?? [];
  const sidebarGalleries = userGalleries.map((g) => ({
    id: g.id,
    name: g.name,
    slug: g.slug,
    isPublic: g.isPublic,
    frameCount: g.images.length,
  }));

  return (
    <DashboardShell
      galleries={sidebarGalleries}
      user={{ name: session.user.name, email: session.user.email }}
    >
      {children}
    </DashboardShell>
  );
}
