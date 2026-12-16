import { toast } from "sonner";

import { formStateToBody } from "@/lib/draft-fields";
import type { DraftFormState } from "@/lib/draft-fields";
import { errorMessage } from "@/lib/errors";
import {
  closeNewEvent,
  newEventRange,
  openNewEvent,
  updateNewEvent,
  useNewEventForm,
} from "@/lib/new-event-store";
import { useCreateDraft, useSaveDraft, useUpdateDraft } from "@/lib/queries/drafts";
import { placeholderEvent, useOptimisticEvents } from "@/lib/queries/optimistic-events";

function usePersistNewEvent() {
  const createDraft = useCreateDraft();
  const updateDraft = useUpdateDraft();
  const saveDraft = useSaveDraft();

  const persist = async (form: DraftFormState, range: { start: Date; end: Date }) => {
    const created = await createDraft.mutateAsync({
      body: {
        mode: "new",
        start: range.start.toISOString(),
        end: range.end.toISOString(),
        allDay: form.allDay,
        timeZone: form.timeZone,
      },
    });
    const updated = await updateDraft.mutateAsync({
      params: { path: { draftId: created.id } },
      body: formStateToBody(form, created, created.version),
    });

    await saveDraft.mutateAsync({ params: { path: { draftId: updated.id } } });
  };

  return { persist, busy: createDraft.isPending || updateDraft.isPending };
}

export function useQuickCreate() {
  const form = useNewEventForm();
  const { persist, busy } = usePersistNewEvent();
  const cache = useOptimisticEvents();
  const range = form === null ? null : newEventRange(form);

  const save = async (latest: DraftFormState) => {
    const span = newEventRange(latest);

    if (span === null) {
      return;
    }

    const rollback = cache.insert(
      placeholderEvent({
        start: span.start,
        end: span.end,
        summary: latest.summary.trim() || "New event",
        calendarId: latest.calendarId,
      }),
    );

    closeNewEvent();

    try {
      await persist(latest, span);
    } catch (error) {
      rollback();
      updateNewEvent(latest);
      toast.error("Couldn’t save event", { description: errorMessage(error) });
    }
  };

  return {
    form,
    range,
    draft: form !== null && !form.allDay ? range : null,
    guests: form?.requiredGuests,
    busy,
    begin: (start: Date) => {
      openNewEvent(start);
    },
    setRange: (start: Date, end: Date) => {
      openNewEvent(start, end);
    },
    update: updateNewEvent,
    cancel: closeNewEvent,
    save: (latest: DraftFormState) => {
      void save(latest);
    },
  };
}
