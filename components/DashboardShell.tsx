"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRightStartOnRectangleIcon,
  ArrowTopRightOnSquareIcon,
  Bars3Icon,
  Squares2X2Icon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { authClient } from "@/lib/auth-client";
import Logo from "./Icons/Logo";
import NewGalleryButton from "./NewGalleryButton";
import ThemeToggle from "./ThemeToggle";

export type SidebarGalleryItem = {
  id: string;
  name: string;
  slug: string;
  isPublic: boolean;
  frameCount: number;
};

export default function DashboardShell({
  galleries,
  user,
  children,
}: {
  galleries: SidebarGalleryItem[];
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeGallery = galleries.find((g) =>
    pathname.startsWith(`/dashboard/gallery/${g.slug}`),
  );
  const isSettings = pathname.endsWith("/settings");

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center rounded-md py-1 text-foreground transition-opacity duration-150 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo size={20} />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close studio navigation"
          className="inline-flex size-8 items-center justify-center rounded-lg text-text-muted hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden cursor-pointer"
        >
          <XMarkIcon className="size-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Primary studio links */}
      <nav aria-label="Studio" className="flex-1 overflow-y-auto px-3 pt-4 pb-4">
        <div className="space-y-1">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              pathname === "/dashboard"
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-text-secondary hover:bg-sidebar-accent/60 hover:text-foreground"
            }`}
          >
            <span className="flex w-4 shrink-0 items-center justify-center">
              <Squares2X2Icon className="size-4" strokeWidth={1.5} />
            </span>
            <span className="truncate">Client galleries</span>
          </Link>

          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-text-secondary transition-colors duration-150 hover:bg-sidebar-accent/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex w-4 shrink-0 items-center justify-center">
              <ArrowTopRightOnSquareIcon className="size-4" strokeWidth={1.5} />
            </span>
            <span className="truncate">Public index</span>
          </Link>
        </div>

        {/* Client sets list (24px above, 8px below) */}
        <div className="mt-6">
          <p className="mb-2 px-2.5 text-xs text-text-muted">Client sets</p>
          {galleries.length === 0 ? (
            <p className="px-2.5 py-2 text-xs text-text-muted">
              No sets created yet
            </p>
          ) : (
            <ul className="space-y-0.5">
              {galleries.map((gallery) => {
                const isActive = pathname.startsWith(
                  `/dashboard/gallery/${gallery.slug}`,
                );
                return (
                  <li key={gallery.id}>
                    <Link
                      href={`/dashboard/gallery/${gallery.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className={`flex h-8 items-center justify-between gap-2 rounded-lg px-2.5 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isActive
                          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                          : "text-text-secondary hover:bg-sidebar-accent/60 hover:text-foreground"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex w-4 shrink-0 items-center justify-center">
                          <span
                            aria-hidden="true"
                            className={`size-1.5 rounded-full ${
                              gallery.isPublic
                                ? "bg-brand"
                                : "bg-text-muted/50"
                            }`}
                          />
                        </span>
                        <span className="truncate">{gallery.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-text-muted">
                        {String(gallery.frameCount).padStart(2, "0")}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </nav>

      {/* Studio account & theme */}
      <div className="mt-auto space-y-3 border-t border-sidebar-border p-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs text-text-muted">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors duration-150 hover:bg-sidebar-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <ArrowRightStartOnRectangleIcon
              className="size-4"
              strokeWidth={1.5}
            />
          </button>
        </div>
        <ThemeToggle />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-sidebar-border md:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#12110f]/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-sidebar-border shadow-lg">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main studio workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open studio navigation"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden cursor-pointer"
            >
              <Bars3Icon className="size-4" strokeWidth={1.5} />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-2 text-sm"
            >
              <Link
                href="/dashboard"
                className="text-text-secondary transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              >
                Studio
              </Link>
              {activeGallery && (
                <>
                  <span className="text-border">/</span>
                  <Link
                    href={`/dashboard/gallery/${activeGallery.slug}`}
                    className="truncate font-mono text-xs text-brand-ink transition-opacity duration-150 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                  >
                    @{activeGallery.slug}
                  </Link>
                </>
              )}
              {activeGallery && isSettings && (
                <>
                  <span className="text-border">/</span>
                  <span className="text-text-secondary">Settings</span>
                </>
              )}
            </nav>
          </div>

          <NewGalleryButton />
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
