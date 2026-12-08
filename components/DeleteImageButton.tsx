"use client";

import { useState, useTransition } from "react";
import { TrashIcon } from "@heroicons/react/24/outline";
import { deleteImage } from "@/actions/image-actions";

export default function DeleteImageButton({ imageId }: { imageId: string }) {
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleDelete() {
    startTransition(async () => {
      await deleteImage(imageId);
      setConfirmOpen(false);
    });
  }

  if (confirmOpen) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleDelete}
          disabled={isPending}
          className="inline-flex h-6 items-center rounded-[4px] bg-destructive px-2 text-[11px] font-medium text-white transition-opacity duration-150 hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          {isPending ? "Removing..." : "Confirm"}
        </button>
        <button
          type="button"
          onClick={() => setConfirmOpen(false)}
          disabled={isPending}
          className="inline-flex h-6 items-center rounded-[4px] border border-border bg-background px-2 text-[11px] font-medium text-text-secondary transition-colors duration-150 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirmOpen(true)}
      className="inline-flex size-6 items-center justify-center rounded-[4px] text-text-muted transition-colors duration-150 hover:bg-secondary hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      aria-label="Delete frame"
      title="Delete frame"
    >
      <TrashIcon className="size-3.5" strokeWidth={1.5} />
    </button>
  );
}
