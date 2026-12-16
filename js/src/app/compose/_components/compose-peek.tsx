import { ClockIcon } from "lucide-react";

import { TitleSection } from "@/app/compose/_components/compose-text-sections";
import { formatLongDate, slotWhenLabel } from "@/lib/calendar-format";
import { parseDateParam } from "@/lib/calendar-time";
import type { DraftFormState } from "@/lib/draft-fields";
import { fromInputValue } from "@/lib/draft-fields";

function whenLabel(form: DraftFormState, start: string, end: string): string {
  if (form.allDay) {
    const day = parseDateParam(form.startValue);

    return day === null ? "All day" : `All day · ${formatLongDate(day)}`;
  }

  return slotWhenLabel(
    new Date(fromInputValue(form.startValue, false, start)),
    new Date(fromInputValue(form.endValue, false, end)),
  );
}

export function ComposePeek({
  form,
  start,
  end,
  onChange,
}: {
  form: DraftFormState;
  start: string;
  end: string;
  onChange: (next: DraftFormState) => void;
}) {
  return (
    <>
      <div className="mx-4 mb-3 flex items-center gap-3 px-1 type-subheadline text-muted-foreground">
        <ClockIcon aria-hidden="true" className="size-5 shrink-0" />
        {whenLabel(form, start, end)}
      </div>
      <div className="px-4">
        <TitleSection form={form} onChange={onChange} />
      </div>
    </>
  );
}
