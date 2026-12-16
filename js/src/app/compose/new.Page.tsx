import { useLocation, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";

import { ComposeSheet } from "@/app/compose/_components/compose-sheet";
import { FormCardSkeleton } from "@/components/skeletons";
import { HOUR_MS } from "@/lib/calendar-time";
import { errorMessage } from "@/lib/errors";
import { useNow } from "@/lib/hooks/use-now";
import { useOnceWhen } from "@/lib/hooks/use-once-when";
import { useCreateDraft } from "@/lib/queries/drafts";

function initialRange(startParam: string | null, nowMs: number): { start: string; end: string } {
  const parsed = startParam === null ? null : new Date(startParam);
  const validStart =
    parsed !== null && !Number.isNaN(parsed.getTime())
      ? parsed
      : new Date(Math.ceil(nowMs / HOUR_MS) * HOUR_MS);

  return {
    start: validStart.toISOString(),
    end: new Date(validStart.getTime() + HOUR_MS).toISOString(),
  };
}

export function NewComposePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const nowMs = useNow();
  const createDraft = useCreateDraft();

  useOnceWhen(true, () => {
    const { start, end } = initialRange(searchParams.get("start"), nowMs);
    const { timeZone } = new Intl.DateTimeFormat().resolvedOptions();

    createDraft.mutate(
      { body: { mode: "new", start, end, allDay: false, timeZone } },
      {
        onSuccess: (draft) => {
          void navigate(`/compose/${draft.id}`, {
            replace: true,
            state: { entered: true },
          });
        },
        onError: (error) => {
          toast.error("Couldn’t start draft", { description: errorMessage(error) });
          void navigate(-1);
        },
      },
    );
  });

  return (
    <ComposeSheet
      title="New event"
      saving={false}
      autoSaving={false}
      disabled
      onClose={() => {
        if (location.key === "default") {
          void navigate("/", { replace: true });
        } else {
          void navigate(-1);
        }
      }}
      peek={<div className="mx-4 mb-4 h-14 animate-pulse rounded-2xl bg-fill" />}
    >
      <FormCardSkeleton />
    </ComposeSheet>
  );
}
