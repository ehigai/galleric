"use client";

import { useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import CreateGalleryFormModal from "@/components/forms/CreateGalleryForm";

export default function NewGalleryButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && <CreateGalleryFormModal setGalleryCreateModal={setOpen} />}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <PlusIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
        <span>New gallery</span>
      </button>
    </>
  );
}
