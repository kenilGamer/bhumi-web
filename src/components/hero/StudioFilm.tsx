"use client";

import { useEffect, useRef, useState } from "react";
import { film } from "@/content/media";

/**
 * "Watch Studio Film" — opens a native <dialog> with the configured film.
 * The current film is a temporary site walkthrough from the legacy library
 * (audio removed); replace `film` in content/media when a studio film exists.
 */
export function StudioFilm({ label }: { label: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      videoRef.current?.play().catch(() => {});
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex min-h-12 items-center gap-3 text-[0.9375rem] font-medium text-ink"
        aria-haspopup="dialog"
      >
        <span className="flex size-12 items-center justify-center rounded-full border border-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-ivory">
          <svg viewBox="0 0 16 16" className="ml-0.5 size-3.5" fill="currentColor" aria-hidden="true">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        </span>
        <span className="flex flex-col items-start leading-tight">
          {label}
          <span className="text-micro mt-1 text-ink-2 lg:hidden">{film.durationLabel}</span>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => {
          setOpen(false);
          videoRef.current?.pause();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        aria-label={film.title}
        className="m-auto max-h-[92svh] w-auto max-w-[min(92vw,28rem)] overflow-visible bg-transparent p-0 backdrop:bg-deep/90 backdrop:backdrop-blur-sm"
      >
        <div className="relative">
          <video
            ref={videoRef}
            src={film.src}
            poster={film.poster}
            controls
            playsInline
            muted
            preload="none"
            width={film.width}
            height={film.height}
            className="block max-h-[82svh] w-auto rounded-card bg-black"
          />
          <div className="mt-3 flex items-start justify-between gap-4 text-on-dark">
            <p className="text-micro max-w-[30ch] uppercase text-on-dark-2">
              <span className="text-on-dark">{film.title}</span>
              <br />
              {film.note}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-label min-h-11 rounded-control border border-line-dark px-4"
            >
              Close
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
