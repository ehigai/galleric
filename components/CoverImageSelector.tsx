"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { ArrowUpTrayIcon, CheckIcon } from "@heroicons/react/24/outline";
import { setCoverImage, uploadAndSaveImages } from "@/actions/image-actions";
import { ImageProps } from "@/types/type";

type Tab = "gallery" | "upload";

export default function CoverImageSelector({
  gallerySlug,
  images,
  currentCoverId,
}: {
  gallerySlug: string;
  images: ImageProps[];
  currentCoverId?: string;
}) {
  const [tab, setTab] = useState<Tab>("gallery");
  const [selectedId, setSelectedId] = useState<string | undefined>(
    currentCoverId,
  );
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null,
  );

  function handleSelect(id: string) {
    if (id === selectedId) return;
    setSelectedId(id);
    setFeedback(null);
    startTransition(async () => {
      const res = await setCoverImage(id, gallerySlug);
      if (res.success) {
        setFeedback({ ok: true, msg: "Cover frame updated" });
      } else {
        setSelectedId(currentCoverId);
        setFeedback({
          ok: false,
          msg:
            "error" in res && typeof res.error === "string"
              ? res.error
              : "Failed to set cover frame",
        });
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Tab switcher */}
        <div
          role="group"
          aria-label="Cover source"
          className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-secondary p-1"
        >
          {(["gallery", "upload"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className={`h-7 rounded-[6px] px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer ${
                tab === t
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-text-secondary hover:text-foreground"
              }`}
            >
              {t === "gallery" ? "From shoot" : "Upload new"}
            </button>
          ))}
        </div>

        {isPending && (
          <span className="font-mono text-xs text-text-muted">Saving...</span>
        )}
      </div>

      {/* Feedback */}
      {feedback && (
        <p
          role="status"
          className={`rounded-lg border px-3 py-2 text-xs font-medium ${
            feedback.ok
              ? "border-border bg-secondary text-foreground"
              : "border-destructive/30 bg-background text-destructive"
          }`}
        >
          {feedback.msg}
        </p>
      )}

      {tab === "gallery" ? (
        images.length === 0 ? (
          <p className="text-sm text-text-secondary">
            No frames in this shoot yet
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {images.map((img, idx) => {
              const isSelected = img.id === selectedId;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => handleSelect(img.id)}
                  disabled={isPending}
                  aria-label={`Select frame ${idx + 1} as cover`}
                  aria-pressed={isSelected}
                  className={`relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition-[border-color,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 cursor-pointer ${
                    isSelected
                      ? "border-brand"
                      : "border-transparent hover:border-foreground/20"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={`Shoot frame ${idx + 1}`}
                    fill
                    sizes="160px"
                    className="object-cover"
                    placeholder={img.blurDataUrl ? "blur" : "empty"}
                    blurDataURL={img.blurDataUrl ?? undefined}
                  />
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 inline-flex size-5 items-center justify-center rounded-full bg-brand text-brand-foreground">
                      <CheckIcon className="size-3.5" strokeWidth={2} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )
      ) : (
        <UploadNewCover gallerySlug={gallerySlug} onUploaded={handleSelect} />
      )}
    </div>
  );
}

function UploadNewCover({
  gallerySlug,
  onUploaded,
}: {
  gallerySlug: string;
  onUploaded: (newId: string) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError(null);
  }

  async function handleUpload() {
    if (!file) return;
    setError(null);
    const formData = new FormData();
    formData.append("images", file);

    startTransition(async () => {
      const res = await uploadAndSaveImages(formData, gallerySlug);
      if (res.success && "data" in res && res.data?.[0]) {
        const newId = res.data[0].id;
        await setCoverImage(newId, gallerySlug);
        onUploaded(newId);
        setPreview(null);
        setFile(null);
      } else {
        setError(
          "error" in res && typeof res.error === "string"
            ? res.error
            : "Upload failed",
        );
      }
    });
  }

  return (
    <div className="space-y-4">
      <label className="relative flex h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-dashed border-border bg-background transition-colors duration-150 hover:border-foreground/30">
        {preview ? (
          <Image
            src={preview}
            alt="Selected cover preview"
            fill
            className="object-cover"
          />
        ) : (
          <>
            <ArrowUpTrayIcon
              className="size-5 text-text-muted"
              strokeWidth={1.5}
            />
            <span className="text-sm text-text-secondary">
              Choose a cover photograph
            </span>
          </>
        )}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFile}
        />
      </label>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <button
        type="button"
        onClick={handleUpload}
        disabled={!file || isPending}
        className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        {isPending ? "Uploading..." : "Upload and set cover"}
      </button>
    </div>
  );
}
