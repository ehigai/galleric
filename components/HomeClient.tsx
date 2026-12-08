"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRightIcon,
  PhotoIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { authClient } from "@/lib/auth-client";
import Logo from "./Icons/Logo";
import SignInFormModal from "./forms/SignInForm";
import ThemeToggle from "./ThemeToggle";
import { Gallery } from "@/prisma/generated/prisma/client";
import { ImageProps } from "@/types/type";

export type LandingGallery = Gallery & {
  images: ImageProps[];
  owner?: { name: string } | null;
  _count?: {
    images: number;
    likes: number;
  };
};

type FilterMode = "all" | "open";

function formatFrameCount(count: number) {
  const padded = String(count).padStart(2, "0");
  return `${padded} ${count === 1 ? "frame" : "frames"}`;
}

export default function HomeClient({
  galleries,
}: {
  galleries: LandingGallery[];
  photoId?: string;
}) {
  const { data: session, isPending } = authClient.useSession();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [filter, setFilter] = useState<FilterMode>("all");

  const visibleGalleries = useMemo(() => {
    if (filter === "open") {
      return galleries.filter((g) => g.allowContribute);
    }
    return galleries;
  }, [galleries, filter]);

  const totalFrames = useMemo(
    () =>
      galleries.reduce(
        (sum, g) => sum + (g._count?.images ?? g.images.length),
        0,
      ),
    [galleries],
  );

  return (
    <>
      {showLoginModal && (
        <SignInFormModal setShowLoginModal={setShowLoginModal} />
      )}

      <div className="min-h-screen bg-background text-foreground">
        {/* ── Hero stage (matches warm-charcoal studio scene edge-to-edge) ── */}
        <section className="relative overflow-hidden bg-[#161513] text-[#efe9de]">
          {/* Desktop full-bleed studio photograph with calm negative space on left */}
          <div className="pointer-events-none absolute inset-0 hidden md:block">
            <Image
              src="/hero-studio.webp"
              alt="Framed monochrome coastal print, brass loupe, and medium-format camera resting on a sunlit linen studio ledge"
              width={1376}
              height={768}
              priority
              fetchPriority="high"
              sizes="100vw"
              className="h-full w-full object-cover object-right"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#161513] via-[#161513]/80 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#161513] via-transparent to-[#161513]/45"
            />
          </div>

          {/* Quiet top navigation */}
          <header className="relative z-10 mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
            <Link
              href="/"
              className="inline-flex items-center rounded-md py-1 text-[#efe9de] transition-opacity duration-150 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43]"
            >
              <Logo />
            </Link>

            <nav
              aria-label="Primary"
              className="flex items-center gap-6 text-sm"
            >
              <a
                href="#galleries"
                className="hidden text-[#aaa398] transition-colors duration-150 hover:text-[#efe9de] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43] rounded-sm sm:inline-block"
              >
                Public index
              </a>

              {isPending ? (
                <span className="font-mono text-xs text-[#8a847a]">
                  Checking session
                </span>
              ) : session ? (
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => authClient.signOut()}
                    className="text-[#aaa398] transition-colors duration-150 hover:text-[#efe9de] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43] rounded-sm cursor-pointer"
                  >
                    Sign out
                  </button>
                  <Link
                    href="/dashboard"
                    className="inline-flex h-9 items-center rounded-lg bg-[#efe9de] px-4 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#f7f4ee] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43]"
                  >
                    Dashboard
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                    className="hidden text-[#aaa398] transition-colors duration-150 hover:text-[#efe9de] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43] rounded-sm sm:inline-block cursor-pointer"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#efe9de] px-4 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#f7f4ee] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43] cursor-pointer"
                  >
                    <PlusIcon className="size-4" strokeWidth={1.5} />
                    New gallery
                  </button>
                </div>
              )}
            </nav>
          </header>

          {/* Hero editorial copy */}
          <div className="relative z-10 mx-auto max-w-7xl px-6 pt-12 pb-20 sm:pt-20 sm:pb-28 lg:px-8 lg:pt-20 lg:pb-44">
            <div className="unslop-enter max-w-[34rem]">
              <p className="inline-flex items-center gap-2 font-mono text-xs text-[#aaa398]">
                <span
                  aria-hidden="true"
                  className="inline-block size-1.5 rounded-full bg-[#d96b43]"
                />
                <span>Client proofing &amp; @slug galleries</span>
              </p>

              <h1 className="mt-4 font-serif text-[40px] font-normal leading-[1.04] tracking-[-0.025em] text-[#efe9de] sm:text-[56px] lg:text-[64px]">
                Curated galleries and proof sheets for photographers
              </h1>

              <p className="mt-5 max-w-[34rem] text-[17px] leading-[27px] text-[#aaa398] sm:text-[18px] sm:leading-[28px]">
                Publish client sets at clean @slug links, collect second-shooter
                uploads, and review frame-by-frame comments without clutter
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {session ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#efe9de] px-5 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#f7f4ee] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43]"
                  >
                    Open studio
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#efe9de] px-5 text-sm font-medium text-[#161513] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#f7f4ee] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43] cursor-pointer"
                  >
                    Open your studio
                  </button>
                )}

                <a
                  href="#galleries"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#efe9de]/15 bg-[#262421]/80 px-5 text-sm font-medium text-[#efe9de] transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#efe9de]/25 hover:bg-[#262421] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d96b43]"
                >
                  Browse index
                </a>
              </div>
            </div>

            {/* Mobile studio image stacked cleanly after actions with edge blend */}
            <div className="relative mt-8 overflow-hidden rounded-xl md:hidden">
              <Image
                src="/hero-studio.webp"
                alt="Framed monochrome coastal print, brass loupe, and medium-format camera resting on a sunlit linen studio ledge"
                width={1376}
                height={768}
                sizes="100vw"
                className="aspect-video w-full object-cover object-right"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161513]/70 via-transparent to-[#161513]/30"
              />
            </div>
          </div>
        </section>

        {/* ── Rising contact-sheet product view ──────────────────────────── */}
        <main
          id="galleries"
          className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 pb-16 sm:-mt-14 sm:px-6 lg:-mt-20 lg:px-8"
        >
          <div className="rounded-2xl border border-border bg-card p-4 shadow-lg sm:p-6">
            {/* Index toolbar */}
            <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="text-base font-medium text-foreground">
                  Public gallery index
                </h2>
                <p className="font-mono text-xs tabular-nums text-text-muted">
                  {String(galleries.length).padStart(2, "0")}{" "}
                  {galleries.length === 1 ? "gallery" : "galleries"} ·{" "}
                  {formatFrameCount(totalFrames)}
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter public galleries"
                className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-secondary p-1"
              >
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  aria-pressed={filter === "all"}
                  className={`h-7 rounded-[6px] px-3 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    filter === "all"
                      ? "bg-card text-foreground shadow-2xs"
                      : "text-text-secondary hover:text-foreground"
                  }`}
                >
                  All sets
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("open")}
                  aria-pressed={filter === "open"}
                  className={`h-7 rounded-[6px] px-3 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    filter === "open"
                      ? "bg-card text-foreground shadow-2xs"
                      : "text-text-secondary hover:text-foreground"
                  }`}
                >
                  Open upload
                </button>
              </div>
            </div>

            {/* Contact-sheet grid */}
            {visibleGalleries.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <PhotoIcon
                  className="size-6 text-text-muted"
                  strokeWidth={1.5}
                />
                <p className="text-sm text-text-secondary">
                  No public galleries match this filter yet
                </p>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleGalleries.map((gallery, index) => {
                  const coverImage = gallery.images[0];
                  const frameCount =
                    gallery._count?.images ?? gallery.images.length;
                  const sheetNumber = String(index + 1).padStart(2, "0");

                  return (
                    <Link
                      href={`/@${gallery.slug}`}
                      key={gallery.id}
                      className="group flex flex-col rounded-2xl border border-border bg-background p-2 transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-foreground/20 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {/* Nested radius: outer 16px - padding 8px = inner 8px */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-secondary">
                        {coverImage ? (
                          <Image
                            src={coverImage.url}
                            alt={`Cover frame for ${gallery.name}`}
                            fill
                            loading="lazy"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover"
                            placeholder={
                              coverImage.blurDataUrl ? "blur" : "empty"
                            }
                            blurDataURL={coverImage.blurDataUrl ?? undefined}
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-text-muted">
                            <PhotoIcon
                              className="size-5"
                              strokeWidth={1.5}
                            />
                            <span className="font-mono text-xs tabular-nums">
                              00 frames
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5 px-2 pt-3 pb-2">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="truncate text-[15px] font-medium text-foreground">
                            {gallery.name}
                          </span>
                          <span className="shrink-0 font-mono text-xs tabular-nums text-text-muted">
                            {formatFrameCount(frameCount)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="font-mono text-text-muted tabular-nums">
                              {sheetNumber}
                            </span>
                            <span className="truncate font-mono text-brand-ink">
                              @{gallery.slug}
                            </span>
                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1 text-text-secondary">
                            <span>
                              {gallery.allowContribute
                                ? "Open upload"
                                : "Curated"}
                            </span>
                            <ArrowUpRightIcon
                              className="size-3.5 text-text-muted transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              strokeWidth={1.5}
                            />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </main>

        {/* Quiet footer */}
        <footer className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-border px-6 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
            <span className="font-medium text-foreground">Galleric</span>
            <span>Client proof sheets &amp; collaborative photo sets</span>
          </div>
          <ThemeToggle />
        </footer>
      </div>
    </>
  );
}
