import { RescheduleDialog } from "@/app/_components/calendar/reschedule-dialog";
import type { useReschedule } from "@/lib/hooks/use-reschedule";

interface GridOverlaysProps {
  reschedule: ReturnType<typeof useReschedule>;
}

export function GridOverlays({ reschedule }: GridOverlaysProps) {
  return reschedule.pending === null ? null : (
    <RescheduleDialog
      move={reschedule.pending}
      onCancel={reschedule.cancel}
      onConfirm={reschedule.confirm}
    />
  );
}
