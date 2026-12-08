"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpTrayIcon,
  PhotoIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { uploadAndSaveImages } from "@/actions/image-actions";

type ImagePayload = {
  file: File;
  preview: string;
};

interface ImageUploaderProps {
  onUploadComplete?: () => void;
  gallerySlug: string;
}

const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|avif|heic|heif|bmp|tiff?)$/i;

function isImageFile(file: File) {
  return file.type.startsWith("image/") || IMAGE_EXT_RE.test(file.name);
}

export default function ImageUploader({
  onUploadComplete,
  gallerySlug,
}: ImageUploaderProps) {
  const router = useRouter();
  const [images, setImages] = useState<ImagePayload[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const handleButtonClick = () => fileInputRef.current?.click();

  function queueFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    const allFiles = Array.from(fileList);
    const validFiles = allFiles.filter(isImageFile);
    const skippedCount = allFiles.length - validFiles.length;

    const newImages = validFiles.map((file) => {
      const preview = URL.createObjectURL(file);
      objectUrlsRef.current.push(preview);
      return { file, preview };
    });

    if (newImages.length > 0) {
      setImages((prev) => [...prev, ...newImages]);
    }

    if (skippedCount > 0) {
      setError(
        `${skippedCount} unsupported ${
          skippedCount === 1 ? "file was" : "files were"
        } skipped. Choose JPEG, PNG, WebP, AVIF, or HEIC images`,
      );
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    queueFiles(e.target.files);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeImage = (indexToRemove: number) => {
    setImages((prev) => {
      const updatedImages = [...prev];
      const removed = updatedImages.splice(indexToRemove, 1)[0];
      URL.revokeObjectURL(removed.preview);
      objectUrlsRef.current = objectUrlsRef.current.filter(
        (url) => url !== removed.preview,
      );
      return updatedImages;
    });
  };

  const handleUpload = async () => {
    if (images.length === 0) return;
    setIsUploading(true);
    setError(null);

    const remaining: ImagePayload[] = [];
    const errors: string[] = [];
    let uploadedCount = 0;

    try {
      for (let i = 0; i < images.length; i++) {
        const item = images[i];
        setUploadProgress({ current: i + 1, total: images.length });

        const formData = new FormData();
        formData.append("images", item.file);

        try {
          const response = await uploadAndSaveImages(formData, gallerySlug);
          if (response?.success) {
            uploadedCount++;
            URL.revokeObjectURL(item.preview);
            objectUrlsRef.current = objectUrlsRef.current.filter(
              (url) => url !== item.preview,
            );
          } else {
            remaining.push(item);
            errors.push(
              `${item.file.name}: ${
                response?.error || "Failed to upload image"
              }`,
            );
          }
        } catch (err) {
          remaining.push(item);
          const msg =
            err instanceof Error ? err.message : "Upload request failed";
          errors.push(`${item.file.name}: ${msg}`);
        }
      }

      setImages(remaining);
      if (errors.length > 0) {
        setError(errors[0]);
      }
      if (uploadedCount > 0) {
        if (onUploadComplete) onUploadComplete();
        router.refresh();
      }
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        queueFiles(e.dataTransfer.files);
      }}
      className={`rounded-2xl border border-dashed bg-card p-5 transition-colors duration-150 ${
        isDragging ? "border-brand bg-secondary/70" : "border-border"
      }`}
    >
      <input
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-text-secondary">
            <ArrowUpTrayIcon className="size-4" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              Upload shoot frames
            </p>
            <p className="text-xs text-text-secondary">
              Drop photos here or select files to publish to /@{gallerySlug}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleButtonClick}
            disabled={isUploading}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <PhotoIcon
              className="size-4 text-text-muted"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>Select photos</span>
          </button>

          <button
            type="button"
            onClick={handleUpload}
            disabled={images.length === 0 || isUploading}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {isUploading && uploadProgress
              ? `Uploading ${uploadProgress.current} of ${uploadProgress.total}...`
              : images.length > 0
                ? `Upload ${images.length} ${images.length === 1 ? "frame" : "frames"}`
                : "Upload frames"}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-destructive/25 bg-background px-3 py-2 text-xs text-destructive"
        >
          {error}
        </p>
      )}

      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-4 lg:grid-cols-6">
          {images.map((img, index) => (
            <div
              key={img.preview}
              className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-secondary"
            >
              <img
                src={img.preview}
                alt={`Queued frame ${index + 1}`}
                className={`h-full w-full object-cover transition-opacity duration-150 ${
                  isUploading ? "opacity-40" : "opacity-100"
                }`}
              />

              {!isUploading && (
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1.5 right-1.5 inline-flex size-6 items-center justify-center rounded-md border border-border bg-card/90 text-foreground transition-colors duration-150 hover:bg-destructive hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  aria-label={`Remove queued frame ${index + 1}`}
                >
                  <XMarkIcon className="size-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
