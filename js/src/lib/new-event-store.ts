import { useSyncExternalStore } from "react";

import { HOUR_MS, isSameDay } from "@/lib/calendar-time";
import { fromInputValue, toInputValue } from "@/lib/draft-fields";
import type { DraftFormState } from "@/lib/draft-fields";

type Listener = () => void;

let current: DraftFormState | null = null;
const listeners = new Set<Listener>();

function emit(next: DraftFormState | null) {
  current = next;

  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: Listener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function blankForm(): DraftFormState {
  return {
    calendarId: "",
    scope: "instance",
    summary: "",
    description: "",
    location: "",
    startValue: "",
    endValue: "",
    allDay: false,
    timeZone: new Intl.DateTimeFormat().resolvedOptions().timeZone,
    recurrenceRule: "",
    requiredGuests: [],
    optionalGuests: [],
    guestsCanSeeOtherGuests: true,
    addConference: false,
    sendUpdates: true,
  };
}

export function useNewEventForm(): DraftFormState | null {
  return useSyncExternalStore(subscribe, () => current);
}

export function openNewEvent(start: Date, end: Date = new Date(start.getTime() + HOUR_MS)) {
  const base = current ?? blankForm();

  emit({
    ...base,
    allDay: false,
    startValue: toInputValue(start.toISOString(), false),
    endValue: toInputValue(end.toISOString(), false),
  });
}

export function updateNewEvent(form: DraftFormState) {
  emit(form);
}

export function closeNewEvent() {
  emit(null);
}

export function newEventRange(form: DraftFormState): { start: Date; end: Date } | null {
  const start = new Date(fromInputValue(form.startValue, form.allDay, ""));
  const end = new Date(fromInputValue(form.endValue, form.allDay, ""));

  return Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) ? null : { start, end };
}

const defaultStartHour = 9;

export function openNewEventOn(date: Date, today: Date) {
  const start = isSameDay(date, today)
    ? new Date(Math.ceil(Date.now() / HOUR_MS) * HOUR_MS)
    : new Date(date.getFullYear(), date.getMonth(), date.getDate(), defaultStartHour);

  openNewEvent(start);
}
