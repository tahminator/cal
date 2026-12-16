import { ClockIcon } from "lucide-react";

import { QuickCreateFields } from "@/app/_components/calendar/quick-create-fields";
import { SheetFrame, SheetHeader } from "@/app/_components/calendar/quick-create-frame";
import { GuestField } from "@/components/guest-field";
import { slotWhenLabel } from "@/lib/calendar-format";
import type { DraftFormState } from "@/lib/draft-fields";
import { useSheetDrag } from "@/lib/hooks/use-sheet-drag";
import type { Calendar } from "@/lib/types/api";

function PeekFields({
  form,
  range,
  onChange,
  onSave,
  onExpand,
}: {
  form: DraftFormState;
  range: { start: Date; end: Date } | null;
  onChange: (next: DraftFormState) => void;
  onSave: () => void;
  onExpand: () => void;
}) {
  return (
    <>
      <form
        className="px-5 pt-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
      >
        <input
          aria-label="Title"
          placeholder="New Event"
          value={form.summary}
          enterKeyHint="done"
          onChange={(event) => {
            onChange({ ...form, summary: event.target.value });
          }}
          className="w-full bg-transparent type-title2 font-semibold outline-none placeholder:text-muted-foreground"
        />
      </form>
      <div className="mx-4 mt-3 divide-y divide-border/40 overflow-hidden rounded-2xl bg-card/80">
        <button
          type="button"
          onClick={onExpand}
          className="flex min-h-12 w-full items-center gap-3 px-4 text-left type-body text-foreground outline-none active:bg-fill"
        >
          <ClockIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
          {range === null ? "Choose a time" : slotWhenLabel(range.start, range.end)}
        </button>
        <GuestField
          label="Guests"
          guests={form.requiredGuests}
          onChange={(requiredGuests) => {
            onChange({ ...form, requiredGuests });
          }}
        />
      </div>
    </>
  );
}

interface QuickCreateSheetProps {
  form: DraftFormState;
  range: { start: Date; end: Date } | null;
  calendars: Calendar[];
  busy: boolean;
  onChange: (next: DraftFormState) => void;
  onCancel: () => void;
  onSave: () => void;
}

export function QuickCreateSheet({
  form,
  range,
  calendars,
  busy,
  onChange,
  onCancel,
  onSave,
}: QuickCreateSheetProps) {
  const { sheetRef, peekRef, snap, expand, dragHandlers } = useSheetDrag(onCancel);

  return (
    <SheetFrame sheetRef={sheetRef} snap={snap}>
      <div ref={peekRef} className="shrink-0 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
        <SheetHeader
          expanded={snap === "full"}
          busy={busy}
          dragHandlers={dragHandlers}
          onCancel={onCancel}
          onSave={onSave}
        />
        <PeekFields
          form={form}
          range={range}
          onChange={onChange}
          onSave={onSave}
          onExpand={expand}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        <QuickCreateFields form={form} calendars={calendars} onChange={onChange} />
      </div>
    </SheetFrame>
  );
}
