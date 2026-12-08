"use client";

import { createGallery, CreateGalleryState } from "@/actions/gallery-actions";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useRef } from "react";

interface CreateGalleryFormModalProps {
  setGalleryCreateModal: (value: boolean) => void;
}

export default function CreateGalleryFormModal({
  setGalleryCreateModal,
}: CreateGalleryFormModalProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [state, formAction, pending] = useActionState<
    CreateGalleryState,
    FormData
  >(createGallery, null);

  useEffect(() => {
    if (state && "slug" in state) {
      dialogRef.current?.close();
      setGalleryCreateModal(false);
      router.push(`/dashboard/gallery/${state.slug}`);
    }
  }, [state, router, setGalleryCreateModal]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    if ("closedBy" in HTMLDialogElement.prototype) return;

    const handleFallbackClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isInsideContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!isInsideContent) {
        dialog.close();
      }
    };

    dialog.addEventListener("click", handleFallbackClick);
    return () => dialog.removeEventListener("click", handleFallbackClick);
  }, []);

  const errors = state && "errors" in state ? state.errors : null;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={() => setGalleryCreateModal(false)}
      className="galleric-dialog m-auto w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-lg"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs text-text-muted">New client set</p>
          <h2 id={titleId} className="text-lg font-medium text-foreground">
            Create gallery
          </h2>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close dialog"
          className="inline-flex size-8 items-center justify-center rounded-lg text-text-muted transition-colors duration-150 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          <XMarkIcon className="size-4" strokeWidth={1.5} />
        </button>
      </div>

      <form action={formAction} className="mt-6 flex flex-col gap-4">
        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="gallery-name"
            className="text-xs font-medium text-text-secondary"
          >
            Gallery name
          </label>
          <input
            id="gallery-name"
            type="text"
            placeholder="Autumn coastal session"
            name="name"
            autoFocus
            className={`h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-ring ${
              errors?.name ? "border-destructive" : "border-border"
            }`}
          />
          {errors?.name && (
            <p className="text-xs text-destructive">{errors.name}</p>
          )}
        </div>

        {/* Slug */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="gallery-slug"
            className="text-xs font-medium text-text-secondary"
          >
            Client link slug
          </label>
          <div
            className={`flex h-10 w-full items-center overflow-hidden rounded-lg border bg-background focus-within:ring-2 focus-within:ring-ring ${
              errors?.slug ? "border-destructive" : "border-border"
            }`}
          >
            <span className="pl-3 pr-0.5 font-mono text-sm text-text-muted select-none">
              @
            </span>
            <input
              id="gallery-slug"
              type="text"
              placeholder="autumn-coastal"
              name="slug"
              className="h-full min-w-0 flex-1 bg-transparent pr-3 font-mono text-sm text-foreground placeholder:text-text-muted focus:outline-none"
            />
          </div>
          {errors?.slug && (
            <p className="text-xs text-destructive">{errors.slug}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          {pending ? "Creating gallery" : "Create gallery"}
        </button>
      </form>
    </dialog>
  );
}
