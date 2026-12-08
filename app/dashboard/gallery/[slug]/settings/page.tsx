import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import SettingsForm from "@/components/forms/SettingsForm";
import CoverImageSelector from "@/components/CoverImageSelector";
import DangerZone from "@/components/DangerZone";
import { getGalleryBySlug } from "@/lib/db/gallery";
import { getImages } from "@/lib/db/image";
import { ImageProps } from "@/types/type";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [gallery, images] = await Promise.all([
    getGalleryBySlug(slug),
    getImages(slug),
  ]);

  if (!gallery) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-text-secondary">Gallery not found</p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3.5 text-sm font-medium text-foreground hover:bg-secondary"
        >
          <ArrowLeftIcon className="size-4" strokeWidth={1.5} />
          <span>Back to galleries</span>
        </Link>
      </div>
    );
  }

  const currentCover = images.find((img) => img.isCover);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="space-y-2 border-b border-border pb-6">
        <Link
          href={`/dashboard/gallery/${slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          <ArrowLeftIcon className="size-3.5" strokeWidth={1.5} />
          <span>Back to {gallery.name}</span>
        </Link>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-foreground">
            Gallery settings
          </h1>
          <span className="font-mono text-xs text-brand-ink">
            /@{gallery.slug}
          </span>
        </div>
      </div>

      {/* Cover frame */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div>
          <h2 className="text-base font-medium text-foreground">
            Cover frame
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Shown on your studio index and public showcase
          </p>
        </div>
        <CoverImageSelector
          gallerySlug={slug}
          images={images as ImageProps[]}
          currentCoverId={currentCover?.id}
        />
      </section>

      {/* Visibility & contributor access */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div>
          <h2 className="text-base font-medium text-foreground">
            Access &amp; delivery
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Control client link visibility and collaborator uploads
          </p>
        </div>
        <SettingsForm gallery={gallery} />
      </section>

      {/* Danger zone */}
      <DangerZone gallerySlug={slug} />
    </div>
  );
}
