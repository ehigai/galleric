"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { clearGallery, deleteGallery } from "@/actions/image-actions";

export default function DangerZone({ gallerySlug }: { gallerySlug: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<"clear" | "delete" | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClear() {
    setError(null);
    startTransition(async () => {
      const res = await clearGallery(gallerySlug);
      if (res.success) {
        setConfirm(null);
      } else {
        setError(
          "error" in res && typeof res.error === "string"
            ? res.error
            : "Failed to clear gallery",
        );
      }
    });
  }

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const res = await deleteGallery(gallerySlug);
      if (res.success) {
        router.push("/dashboard");
      } else {
        setError(
          "error" in res && typeof res.error === "string"
            ? res.error
            : "Failed to delete gallery",
        );
      }
    });
  }

  return (
    <section className="space-y-4 rounded-2xl border border-destructive/25 bg-card p-6">
      <div>
        <h2 className="text-base font-medium text-destructive">Danger zone</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Permanent actions cannot be undone
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/25 bg-background px-3 py-2 text-xs text-destructive"
        >
          {error}
        </p>
      )}

      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
        {/* Clear gallery */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">Clear frames</p>
            <p className="mt-0.5 text-xs text-text-secondary">
              Remove all uploaded photographs while keeping /@{gallerySlug}
            </p>
          </div>
          {confirm === "clear" ? (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
                disabled={isPending}
                className="inline-flex h-8 items-center rounded-lg bg-destructive px-3 text-xs font-medium text-white transition-opacity duration-150 hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                {isPending ? "Clearing..." : "Confirm clear"}
              </button>
              <button
                type="button"
                onClick={() => setConfirm(null)}
                disabled={isPending}
                className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirm("clear")}
              className="inline-flex h-8 shrink-0 items-center rounded-lg border border-destructive/30 px-3 text-xs font-medium text-destructive transition-colors duration-150 hover:bg-destructive hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              Clear frames
            </button>
          )}
        </div>

        {/* Delete gallery */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">
              Delete gallery
            </p>
            <p className="mt-0.5 text-xs text-text-secondary">
              Permanently delete this gallery, its frames, and its /@
              {gallerySlug} link
            </p>
          </div>
          {confirm === "delete" ? (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className="inline-flex h-8 items-center rounded-lg bg-destructive px-3 text-xs font-medium text-white transition-opacity duration-150 hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                {isPending ? "Deleting..." : "Confirm delete"}
              </button>
              <button
                type="button"
                onClick={() => setConfirm(null)}
                disabled={isPending}
                className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirm("delete")}
              className="inline-flex h-8 shrink-0 items-center rounded-lg border border-destructive/30 px-3 text-xs font-medium text-destructive transition-colors duration-150 hover:bg-destructive hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              Delete gallery
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
