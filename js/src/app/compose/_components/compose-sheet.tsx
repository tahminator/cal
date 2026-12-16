import { XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

import { ComposeSaveButton } from "@/app/compose/_components/compose-save-button";
import { Button } from "@/components/ui/button";
import { useKeyboardInset } from "@/lib/hooks/use-keyboard-inset";
import { useSheetDrag } from "@/lib/hooks/use-sheet-drag";

interface ComposeSheetProps {
  title: string;
  saving: boolean;
  autoSaving: boolean;
  disabled: boolean;
  onClose: () => void;
  onSave?: (() => void) | undefined;
  peek: ReactNode;
  children: ReactNode;
  saveLabel?: string;
}

export function ComposeSheet({
  title,
  saving,
  autoSaving,
  disabled,
  onClose,
  onSave,
  peek,
  children,
  saveLabel = "Add",
}: ComposeSheetProps) {
  const keyboardInset = useKeyboardInset();
  const { sheetRef, peekRef, snap, dragHandlers, toggle } = useSheetDrag(onClose);

  return createPortal(
    <dialog
      ref={sheetRef}
      open
      aria-modal="true"
      aria-label={title}
      data-snap={snap}
      data-scroll-lock=""
      className="fixed inset-x-0 bottom-0 z-40 m-0 mx-auto flex w-full max-w-2xl flex-col overflow-hidden rounded-t-[26px] border-0 bg-background p-0 text-foreground shadow-[0_-8px_40px_rgba(0,0,0,0.2)] backdrop-blur-xl will-change-transform dark:ring-[0.5px] dark:ring-white/10"
      style={{
        bottom: keyboardInset,
        height: `calc(100dvh - env(safe-area-inset-top) - 0.75rem - ${keyboardInset}px)`,
      }}
    >
      <div ref={peekRef} className="shrink-0">
        <div
          {...dragHandlers}
          className="cursor-grab touch-none select-none active:cursor-grabbing"
        >
          <button
            type="button"
            data-sheet-handle=""
            aria-label={snap === "full" ? "Collapse event editor" : "Expand event editor"}
            aria-expanded={snap === "full"}
            className="block h-8 w-full pt-2.5 outline-none"
            onClick={(event) => {
              if (event.detail === 0) {
                toggle();
              }
            }}
          >
            <span className="mx-auto block h-1.25 w-9 rounded-full bg-label-tertiary" />
          </button>
          <div className="flex items-center justify-between px-4 pb-2">
            <Button
              variant="ghost"
              size="icon-lg"
              className="rounded-full glass-sm text-foreground"
              aria-label="Close event editor"
              onClick={onClose}
            >
              <XIcon />
            </Button>
            <ComposeSaveButton
              label={saveLabel}
              saving={saving}
              autoSaving={autoSaving}
              disabled={disabled}
              onSave={onSave}
            />
          </div>
        </div>
        {peek}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
