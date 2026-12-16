import { XIcon } from "lucide-react";
import type { PointerEvent, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useKeyboardInset } from "@/lib/hooks/use-keyboard-inset";

interface DragHandlers {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
}

export function SheetHeader({
  expanded,
  busy,
  dragHandlers,
  onCancel,
  onSave,
}: {
  expanded: boolean;
  busy: boolean;
  dragHandlers: DragHandlers;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div {...dragHandlers} className="cursor-grab touch-none select-none active:cursor-grabbing">
      <button
        type="button"
        data-sheet-handle=""
        aria-label={expanded ? "Collapse" : "Expand"}
        className="block h-8 w-full pt-2.5 outline-none"
      >
        <span className="mx-auto block h-1.25 w-9 rounded-full bg-label-tertiary" />
      </button>
      <div className="flex items-center justify-between px-4">
        <Button
          variant="ghost"
          size="icon-lg"
          className="rounded-full glass-sm text-foreground"
          aria-label="Discard"
          onClick={onCancel}
        >
          <XIcon />
        </Button>
        <Button className="h-10 rounded-full px-5" disabled={busy} onClick={onSave}>
          {busy ? <Spinner /> : null}
          Add
        </Button>
      </div>
    </div>
  );
}

export function SheetFrame({
  sheetRef,
  snap,
  children,
}: {
  sheetRef: RefObject<HTMLElement | null>;
  snap: string;
  children: ReactNode;
}) {
  const keyboardInset = useKeyboardInset();

  return createPortal(
    <section
      ref={sheetRef}
      aria-label="New event"
      data-snap={snap}
      data-scroll-lock=""
      className="fixed inset-x-0 bottom-0 z-40 mx-auto flex w-full max-w-2xl flex-col overflow-hidden overscroll-contain rounded-t-[26px] bg-background/95 text-foreground shadow-[0_-8px_40px_rgba(0,0,0,0.2)] backdrop-blur-xl will-change-transform dark:ring-[0.5px] dark:ring-white/10"
      style={{
        bottom: keyboardInset,
        height: `calc(100dvh - env(safe-area-inset-top) - 0.75rem - ${keyboardInset}px)`,
      }}
    >
      {children}
    </section>,
    document.body,
  );
}
