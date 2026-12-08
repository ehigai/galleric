import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowTopRightOnSquareIcon,
  Cog6ToothIcon,
  PhotoIcon,
} from "@heroicons/react/24/outline";
import UploadImages from "@/components/UploadImages";
import DeleteImageButton from "@/components/DeleteImageButton";
import GalleryImageLink from "@/components/GalleryImageLink";
import CopyClientLink from "@/components/CopyClientLink";
import { getImages } from "@/lib/db/image";
import { getGalleryBySlug } from "@/lib/db/gallery";
import { verifySession } from "@/lib/dal";

function formatFrameCount(count: number) {
  const padded = String(count).padStart(2, "0");
  return `${padded} ${count === 1 ? "frame" : "frames"}`;
}

export default async function DashboardGalleryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [images, gallery] = await Promise.all([
    getImages(slug),
    getGalleryBySlug(slug),
  ]);

  let userId: string | null = null;
  try {
    const session = await verifySession();
    userId = session.user.id;
  } catch {
    // Not logged in
  }

  if (!gallery) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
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

  const isGalleryOwner = gallery.ownerId === userId;

  return (
    <div className="space-y-6">
      {/* Shoot header & client delivery controls */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="inline-flex items-center gap-1.5 text-text-secondary">
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${
                  gallery.isPublic ? "bg-brand" : "bg-text-muted/50"
                }`}
              />
              <span>{gallery.isPublic ? "Public" : "Private"}</span>
            </span>
            <span className="text-border">·</span>
            <span className="font-mono text-brand-ink">/@{gallery.slug}</span>
            <span className="text-border">·</span>
            <span className="font-mono tabular-nums text-text-muted">
              {formatFrameCount(images.length)}
            </span>
            <span className="text-border">·</span>
            <span className="text-text-muted">
              {gallery.allowContribute
                ? "Contributor uploads on"
                : "Owner uploads only"}
            </span>
          </div>

          <h1 className="truncate text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-foreground">
            {gallery.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyClientLink slug={slug} variant="bar" />

          <Link
            href={`/@${slug}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Client preview</span>
            <ArrowTopRightOnSquareIcon
              className="size-4 text-text-muted"
              strokeWidth={1.5}
            />
          </Link>

          <Link
            href={`/dashboard/gallery/${slug}/settings`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Cog6ToothIcon
              className="size-4 text-text-muted"
              strokeWidth={1.5}
            />
            <span>Settings</span>
          </Link>
        </div>
      </div>

      {/* Upload shoot frames */}
      <UploadImages gallerySlug={slug} />

      {/* Shoot contact-sheet grid */}
      {images.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <PhotoIcon className="size-7 text-text-muted" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-medium text-foreground">
            No frames in this shoot yet
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Select or drop photos above to upload them and share /@{slug} with
            your client
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {images.map((image, i) => {
            const canDeleteThisImage =
              isGalleryOwner || image.uploaderId === userId;
            const frameIndex = String(i + 1).padStart(2, "0");

            return (
              <div
                key={image.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-2 transition-colors duration-150 hover:border-foreground/20"
              >
                {/* Nested radius: outer 16px - padding 8px = inner 8px */}
                <GalleryImageLink
                  href={`/@${slug}/p/${image.id}`}
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Image
                    src={image.url}
                    alt={`${gallery.name} frame ${frameIndex}`}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                    placeholder={image.blurDataUrl ? "blur" : "empty"}
                    blurDataURL={image.blurDataUrl ?? undefined}
                  />
                  {image.isCover && (
                    <span className="absolute top-2 left-2 rounded-[4px] border border-border bg-card/90 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
                      Cover
                    </span>
                  )}
                </GalleryImageLink>

                <div className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1">
                  <span className="font-mono text-xs tabular-nums text-text-muted">
                    #{frameIndex}
                  </span>

                  <div className="flex items-center gap-2">
                    <GalleryImageLink
                      href={`/@${slug}/p/${image.id}`}
                      className="text-xs font-medium text-text-secondary transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      Preview
                    </GalleryImageLink>

                    {canDeleteThisImage && (
                      <DeleteImageButton imageId={image.id} />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
