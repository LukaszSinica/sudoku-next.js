"use client";

import { ReactNode, useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Appears after the animation on the board has had time to play. */
  delayed?: boolean;
}

/** The native dialog traps focus and closes on Escape by itself. */
export default function Modal({ open, onClose, title, children, delayed }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    dialog.showModal();
    titleRef.current?.focus();
    return () => dialog.close();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "modal m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border bg-background text-foreground shadow-xl",
        delayed && "modal-delayed"
      )}
    >
      <div className="flex flex-col gap-4 p-6">
        <h2
          ref={titleRef}
          id={titleId}
          tabIndex={-1}
          className="text-center text-2xl font-bold outline-none"
        >
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
