"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import useKeypress from "react-use-keypress";
import { useLastViewedPhoto } from "../utils/useLastViewedPhoto";
import SharedModal from "./SharedModal";
import EngagementPanel from "@/components/EngagementPanel";
import { useState, useEffect } from "react";
import { getPhotoBackUrl, clearPhotoBackUrl } from "./GalleryImageLink";


export default function Carousel({
  currentPhotoId,
  gallery,
}: {
  currentPhotoId: string;
  gallery: any;
}) {
  const router = useRouter();
  const [, setLastViewedPhoto] = useLastViewedPhoto();
  const [activePhotoId, setActivePhotoId] = useState(currentPhotoId);

  useEffect(() => {
    setActivePhotoId(currentPhotoId);
  }, [currentPhotoId]);

  const currentPhoto = gallery.images.find(
    (img: any) => img.id === activePhotoId,
  );

  if (!currentPhoto) return null;

  function closeModal() {
    setLastViewedPhoto(currentPhoto.id.toString());
    const backUrl = getPhotoBackUrl() ?? `/@${gallery.slug}`;
    clearPhotoBackUrl();
    router.push(backUrl, { scroll: false });
  }

  function changePhotoId(newVal: string) {
    setActivePhotoId(newVal);
    window.history.pushState(null, "", `/@${gallery.slug}/${newVal}`);
  }

  useKeypress("Escape", () => {
    closeModal();
  });

  const photoId = currentPhoto.id;
  const index = gallery.images.findIndex(
    (img: any) => img.id === activePhotoId,
  );

  return (
    <>
      {/*
        Full-screen overlay — three explicit layers:
          1. Blurred backdrop div  (no pointer-events, just visual)
          2. Invisible close-button (catches clicks that miss the content)
          3. Content div (z-10, stopPropagation so clicks never reach layer 2)
      */}
      <div className="fixed inset-0 z-40">

        {/* ── Layer 1: blurred photo background ── */}
        <div className="pointer-events-none absolute inset-0 bg-black/85 backdrop-blur-2xl">
          {currentPhoto.blurDataUrl && (
            <Image
              src={currentPhoto.blurDataUrl}
              alt="blurred background"
              fill
              priority
              className="object-cover opacity-40 mix-blend-luminosity"
            />
          )}
        </div>

        {/* ── Layer 2: invisible backdrop button — closes modal on click ── */}
        <button
          className="absolute inset-0 cursor-default"
          onClick={closeModal}
          aria-label="Close photo"
        />

        {/*
          ── Layer 3: main content ──
          stopPropagation prevents ANY click inside the panel or image
          from bubbling up to the backdrop button above.
        */}
        <div
          className="absolute inset-0 z-10 flex flex-col lg:flex-row"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Left / top: image carousel (fills remaining space) */}
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <SharedModal
              index={index}
              changePhotoId={changePhotoId}
              currentPhoto={currentPhoto}
              closeModal={closeModal}
              navigation={false}
            />
          </div>

          {/* Right / bottom: engagement panel (fixed width on desktop) */}
          <div className="flex w-full shrink-0 flex-col border-t border-white/10 lg:w-[360px] lg:border-l lg:border-t-0 xl:w-[400px]">
            <EngagementPanel
              photoId={currentPhoto.id}
              uploaderName={currentPhoto.uploader?.name ?? "Unknown"}
              uploadedAt={currentPhoto.createdAt}
            />
          </div>
        </div>

      </div>
    </>
  );
}
