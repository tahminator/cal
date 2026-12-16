import { ComposeCalendarSection } from "@/components/compose/compose-calendar-section";
import { NotesSection, PlaceSection } from "@/components/compose/compose-text-sections";
import { ComposeTimingFields } from "@/components/compose/compose-timing-fields";
import { GuestField } from "@/components/guest-field";
import { ListRow, ListSection } from "@/components/list-section";
import { Switch } from "@/components/ui/switch";
import { commonTimeZones } from "@/lib/draft-fields";
import type { DraftFormState } from "@/lib/draft-fields";
import type { Calendar } from "@/lib/types/api";

interface QuickCreateFieldsProps {
  form: DraftFormState;
  calendars: Calendar[];
  onChange: (next: DraftFormState) => void;
}

function GuestOptions({ form, onChange }: Omit<QuickCreateFieldsProps, "calendars">) {
  const hasGuests = form.requiredGuests.length > 0 || form.optionalGuests.length > 0;

  return (
    <ListSection header="More guests">
      <GuestField
        label="Optional"
        guests={form.optionalGuests}
        onChange={(optionalGuests) => {
          onChange({ ...form, optionalGuests });
        }}
      />
      {hasGuests ? (
        <ListRow className="justify-between py-2.5">
          <span className="type-body">Guests can see guest list</span>
          <Switch
            checked={form.guestsCanSeeOtherGuests}
            onCheckedChange={(guestsCanSeeOtherGuests) => {
              onChange({ ...form, guestsCanSeeOtherGuests });
            }}
          />
        </ListRow>
      ) : null}
    </ListSection>
  );
}

export function QuickCreateFields({ form, calendars, onChange }: QuickCreateFieldsProps) {
  const writable = calendars.filter((cal) => cal.writable);
  const zones = commonTimeZones.includes(form.timeZone)
    ? commonTimeZones
    : [form.timeZone, ...commonTimeZones];

  return (
    <div className="flex flex-col gap-5 pt-5">
      <PlaceSection form={form} onChange={onChange} />
      <ComposeTimingFields form={form} zones={zones} onChange={onChange} />
      {writable.length > 0 ? (
        <ComposeCalendarSection form={form} writable={writable} onChange={onChange} />
      ) : null}
      <GuestOptions form={form} onChange={onChange} />
      <NotesSection form={form} onChange={onChange} />
    </div>
  );
}
