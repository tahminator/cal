import { shiftDate } from "@/lib/calendar-time";
import type { CalendarView } from "@/lib/calendar-time";
import { viewQuery } from "@/lib/calendar-views";
import { useDwell } from "@/lib/hooks/use-dwell";
import { useEventsRange } from "@/lib/queries/events";

const neighborDwellMs = 350;

export function useViewEvents(view: CalendarView, date: Date, account: string | undefined) {
  const current = viewQuery(view, date);
  const dwelled = useDwell(`${view}:${current.from}:${account ?? ""}`, neighborDwellMs);
  const events = useEventsRange({ ...current, account });
  const prev = useEventsRange({
    ...viewQuery(view, shiftDate(view, date, -1)),
    account,
    enabled: dwelled,
  });
  const next = useEventsRange({
    ...viewQuery(view, shiftDate(view, date, 1)),
    account,
    enabled: dwelled,
  });

  return {
    events,
    items: events.data?.items ?? [],
    prevItems: prev.data?.items ?? [],
    nextItems: next.data?.items ?? [],
  };
}
