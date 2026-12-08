import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon, PhotoIcon } from "@heroicons/react/24/outline";
import { getUserGalleries } from "@/lib/db/gallery";
import CopyClientLink from "@/components/CopyClientLink";
import NewGalleryButton from "@/components/NewGalleryButton";

function formatFrameCount(count: number) {
  const padded = String(count).padStart(2, "0");
  return `${padded} ${count === 1 ? "frame" : "frames"}`;
}

export default async function DashboardPage() {
  const userGalleries = await getUserGalleries();

  if (!userGalleries || userGalleries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-24 text-center">
        <PhotoIcon className="size-8 text-text-muted" strokeWidth={1.5} />
        <h1 className="mt-4 text-lg font-medium text-foreground">
          No client galleries yet
        </h1>
        <p className="mt-1 max-w-sm text-sm text-text-secondary">
          Create a gallery to upload shoot frames and copy a shareable /@slug
          link for clients to preview or download
        </p>
        <div className="mt-6">
          <NewGalleryButton />
        </div>
      </div>
    );
  }

  const totalFrames = userGalleries.reduce(
    (sum, gallery) => sum + gallery.images.length,
    0,
  );
  const publicCount = userGalleries.filter((g) => g.isPublic).length;

  return (
    <div className="space-y-6">
      {/* Page header + compact summary bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-foreground">
            Client galleries
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Upload shoots, pick cover frames, and send /@slug links for client
            preview or download
          </p>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-card">
          <div className="px-4 py-2.5">
            <dt className="text-xs text-text-muted">Galleries</dt>
            <dd className="mt-0.5 font-mono text-lg font-medium tabular-nums text-foreground">
              {String(userGalleries.length).padStart(2, "0")}
            </dd>
          </div>
          <div className="px-4 py-2.5">
            <dt className="text-xs text-text-muted">Frames</dt>
            <dd className="mt-0.5 font-mono text-lg font-medium tabular-nums text-foreground">
              {String(totalFrames).padStart(2, "0")}
            </dd>
          </div>
          <div className="px-4 py-2.5">
            <dt className="text-xs text-text-muted">Public</dt>
            <dd className="mt-0.5 font-mono text-lg font-medium tabular-nums text-foreground">
              {String(publicCount).padStart(2, "0")}
            </dd>
          </div>
        </dl>
      </div>

      {/* Contact-sheet grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {userGalleries.map((gallery) => {
          const coverImage =
            gallery.images.find((img) => img.isCover) ?? gallery.images[0];

          return (
            <article
              key={gallery.id}
              className="flex flex-col rounded-2xl border border-border bg-card p-2 transition-colors duration-150 hover:border-foreground/20"
            >
              {/* Nested radius: outer 16px - padding 8px = inner 8px */}
              <Link
                href={`/dashboard/gallery/${gallery.slug}`}
                className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {coverImage ? (
                  <Image
                    src={coverImage.url}
                    alt={`Cover frame for ${gallery.name}`}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                    placeholder={coverImage.blurDataUrl ? "blur" : "empty"}
                    blurDataURL={coverImage.blurDataUrl ?? undefined}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-text-muted">
                    <PhotoIcon className="size-6" strokeWidth={1.5} />
                    <span className="font-mono text-xs tabular-nums">
                      00 frames
                    </span>
                  </div>
                )}
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-3 px-2 pt-3 pb-2">
                <div className="space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <Link
                      href={`/dashboard/gallery/${gallery.slug}`}
                      className="truncate text-[15px] font-medium text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      {gallery.name}
                    </Link>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-text-muted">
                      {formatFrameCount(gallery.images.length)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-mono text-brand-ink">
                      /@{gallery.slug}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-text-secondary">
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${
                          gallery.isPublic ? "bg-brand" : "bg-text-muted/50"
                        }`}
                      />
                      <span>{gallery.isPublic ? "Public" : "Private"}</span>
                    </span>
                  </div>
                </div>

                {/* Delivery actions */}
                <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                  <CopyClientLink slug={gallery.slug} />

                  <div className="flex items-center gap-3 text-xs font-medium">
                    <Link
                      href={`/@${gallery.slug}`}
                      className="inline-flex items-center gap-1 text-text-secondary transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      <span>Preview</span>
                      <ArrowUpRightIcon
                        className="size-3.5 text-text-muted"
                        strokeWidth={1.5}
                      />
                    </Link>
                    <Link
                      href={`/dashboard/gallery/${gallery.slug}`}
                      className="text-foreground transition-colors duration-150 hover:text-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      Manage
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
