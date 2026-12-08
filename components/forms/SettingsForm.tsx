"use client";

import { useActionState, useOptimistic } from "react";
import {
  CreateGalleryState,
  updateGallerySettings,
} from "@/actions/gallery-actions";
import { Gallery } from "@/prisma/generated/prisma/client";

type OptimisticSettings = {
  isPublic: boolean;
  allowContribute: boolean;
};

export default function SettingsForm({ gallery }: { gallery: Gallery }) {
  const [state, formAction, isPending] = useActionState<
    CreateGalleryState,
    FormData
  >(updateGallerySettings, null);

  const [optimisticSettings, addOptimisticUpdate] = useOptimistic<
    OptimisticSettings,
    Partial<OptimisticSettings>
  >(
    {
      isPublic: gallery.isPublic,
      allowContribute: gallery.allowContribute,
    },
    (currentState, optimisticValue) => ({
      ...currentState,
      ...optimisticValue,
    }),
  );

  return (
    <form
      action={(formData) => {
        addOptimisticUpdate({
          isPublic: formData.get("isPublic") === "on",
          allowContribute: formData.get("allowContribution") === "on",
        });
        formAction(formData);
      }}
      className="space-y-3"
    >
      <input type="hidden" name="slug" value={gallery.slug} />

      {/* Toggle: Public */}
      <label
        className={`flex items-center justify-between gap-4 rounded-xl border border-border bg-background p-4 transition-opacity duration-150 cursor-pointer ${
          isPending ? "opacity-70" : ""
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              Public gallery
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-text-muted">
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${
                  optimisticSettings.isPublic ? "bg-brand" : "bg-text-muted/50"
                }`}
              />
              <span>{optimisticSettings.isPublic ? "Live" : "Private"}</span>
            </span>
          </div>
          <p className="mt-1 text-xs text-text-secondary">
            Show in the public showcase and allow anyone with /@{gallery.slug}{" "}
            to view and download
          </p>
        </div>

        <div className="relative shrink-0">
          <input
            type="checkbox"
            role="switch"
            aria-checked={optimisticSettings.isPublic}
            name="isPublic"
            defaultChecked={optimisticSettings.isPublic}
            key={optimisticSettings.isPublic ? "pub-true" : "pub-false"}
            onChange={(e) => e.currentTarget.form?.requestSubmit()}
            className="peer sr-only"
          />
          <div className="h-6 w-11 rounded-full border border-border bg-secondary transition-colors duration-150 peer-checked:border-brand peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-ring" />
          <div className="pointer-events-none absolute top-0.5 left-0.5 size-5 rounded-full bg-card shadow-2xs transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] peer-checked:translate-x-5" />
        </div>
      </label>

      {/* Toggle: Contributions */}
      <label
        className={`flex items-center justify-between gap-4 rounded-xl border border-border bg-background p-4 transition-opacity duration-150 cursor-pointer ${
          isPending ? "opacity-70" : ""
        }`}
      >
        <div className="min-w-0">
          <span className="text-sm font-medium text-foreground">
            Contributor uploads
          </span>
          <p className="mt-1 text-xs text-text-secondary">
            Allow signed-in collaborators to upload frames to this shoot
          </p>
        </div>

        <div className="relative shrink-0">
          <input
            type="checkbox"
            role="switch"
            aria-checked={optimisticSettings.allowContribute}
            name="allowContribution"
            defaultChecked={optimisticSettings.allowContribute}
            key={optimisticSettings.allowContribute ? "ac-true" : "ac-false"}
            onChange={(e) => e.currentTarget.form?.requestSubmit()}
            className="peer sr-only"
          />
          <div className="h-6 w-11 rounded-full border border-border bg-secondary transition-colors duration-150 peer-checked:border-brand peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-ring" />
          <div className="pointer-events-none absolute top-0.5 left-0.5 size-5 rounded-full bg-card shadow-2xs transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] peer-checked:translate-x-5" />
        </div>
      </label>

      <div className="flex items-center justify-between pt-1 text-xs">
        {state && "errors" in state && state.errors?.slug ? (
          <p className="text-destructive">{state.errors.slug}</p>
        ) : (
          <span className="text-text-muted">
            {isPending ? "Saving changes..." : "Changes save automatically"}
          </span>
        )}
      </div>
    </form>
  );
}
