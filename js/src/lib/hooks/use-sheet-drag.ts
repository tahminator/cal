import { useRef } from "react";
import type { PointerEvent } from "react";

const expandDistance = 56;
const dismissDistance = 90;
const tapSlop = 6;
const settle = "transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1)";

interface SheetDragActions {
  onExpand: () => void;
  onDismiss: () => void;
}

function resist(offset: number): number {
  return offset < 0 ? -Math.sqrt(-offset) * 6 : offset;
}

export function useSheetDrag({ onExpand, onDismiss }: SheetDragActions) {
  const sheetRef = useRef<HTMLElement>(null);
  const start = useRef<number | null>(null);
  const offset = useRef(0);

  const place = (value: number, animate: boolean) => {
    const sheet = sheetRef.current;

    if (sheet === null) {
      return;
    }

    sheet.style.transition = animate ? settle : "none";
    sheet.style.transform = value === 0 ? "" : `translateY(${value}px)`;
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    start.current = event.clientY;
    offset.current = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (start.current === null) {
      return;
    }

    offset.current = event.clientY - start.current;
    place(resist(offset.current), false);
  };

  const onPointerUp = () => {
    if (start.current === null) {
      return;
    }

    start.current = null;

    if (Math.abs(offset.current) < tapSlop) {
      place(0, false);
      onExpand();
    } else if (offset.current < -expandDistance) {
      place(-24, true);
      onExpand();
    } else if (offset.current > dismissDistance) {
      place(globalThis.innerHeight, true);
      onDismiss();
    } else {
      place(0, true);
    }
  };

  return {
    sheetRef,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}
