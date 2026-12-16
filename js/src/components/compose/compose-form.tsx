import { ComposeCalendarSection } from "@/components/compose/compose-calendar-section";
import { ComposeFooter } from "@/components/compose/compose-footer";
import { ComposeGuestSection } from "@/components/compose/compose-guest-section";
import { NotesSection, TitleSection } from "@/components/compose/compose-text-sections";
import { ComposeTimingFields } from "@/components/compose/compose-timing-fields";
import { commonTimeZones } from "@/lib/draft-fields";
import type { DraftFormState } from "@/lib/draft-fields";
import type { Calendar, EventDraft } from "@/lib/types/api";

interface ComposeFormProps {
  draft: EventDraft;
  form: DraftFormState;
  calendars: Calendar[];
  deleting: boolean;
  onChange: (next: DraftFormState) => void;
  onDelete: () => void;
}

export function ComposeForm({
  draft,
  form,
  calendars,
  deleting,
  onChange,
  onDelete,
}: ComposeFormProps) {
  const writable = calendars.filter((cal) => cal.writable);
  const zones = commonTimeZones.includes(form.timeZone)
    ? commonTimeZones
    : [form.timeZone, ...commonTimeZones];

  return (
    <div className="flex flex-col gap-5 pb-8">
      <TitleSection form={form} onChange={onChange} />
      <ComposeTimingFields form={form} zones={zones} onChange={onChange} />
      {draft.mode === "new" && writable.length > 0 ? (
        <ComposeCalendarSection form={form} writable={writable} onChange={onChange} />
      ) : null}
      <ComposeGuestSection form={form} onChange={onChange} />
      <NotesSection form={form} onChange={onChange} />
      <ComposeFooter editing={draft.mode === "edit"} deleting={deleting} onDelete={onDelete} />
    </div>
  );
}
