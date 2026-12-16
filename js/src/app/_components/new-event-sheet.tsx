import { QuickCreateSheet } from "@/app/_components/calendar/quick-create-sheet";
import { useQuickCreate } from "@/lib/hooks/use-quick-create";
import { useCalendars } from "@/lib/queries/calendars";

export function NewEventSheet() {
  const quick = useQuickCreate();
  const calendars = useCalendars().data?.items ?? [];
  const writable = calendars.filter((cal) => cal.writable);
  const fallback = writable.find((cal) => cal.isPrimary) ?? writable[0];
  const { form: stored } = quick;

  if (stored === null) {
    return null;
  }

  const form =
    stored.calendarId === "" && fallback !== undefined
      ? { ...stored, calendarId: fallback.id }
      : stored;

  return (
    <QuickCreateSheet
      form={form}
      range={quick.range}
      calendars={calendars}
      busy={quick.busy}
      onChange={quick.update}
      onCancel={quick.cancel}
      onSave={() => {
        quick.save(form);
      }}
    />
  );
}
