import { useLocation, useNavigate, useParams } from "react-router";

import { ComposePeek } from "@/app/compose/_components/compose-peek";
import { ComposeSaveButton } from "@/app/compose/_components/compose-save-button";
import { ComposeSheet } from "@/app/compose/_components/compose-sheet";
import { DraftBody } from "@/app/compose/_components/draft-body";
import { DetailPanel } from "@/components/detail-panel";
import { useDraftGuestAvailability } from "@/lib/hooks/compose-availability-context";
import { useBackLabel } from "@/lib/hooks/use-back-label";
import { useDraftEditor } from "@/lib/hooks/use-draft-editor";

export function DraftComposePage() {
  const { draftId = "" } = useParams();
  const backLabel = useBackLabel("Back");
  const state = useDraftEditor(draftId);
  const editing = state.draft.data?.mode === "edit";
  const location = useLocation();
  const navigate = useNavigate();
  const entered =
    typeof location.state === "object" && location.state !== null && "entered" in location.state;
  const isNew = entered;

  useDraftGuestAvailability(entered, state.editor?.form ?? null);

  if (isNew) {
    const ready = state.loaded !== undefined && state.editor !== null;

    return (
      <ComposeSheet
        title="New event"
        saving={state.saving}
        autoSaving={state.autoSaving}
        disabled={!ready}
        onClose={() => {
          if (location.key === "default") {
            void navigate("/", { replace: true });
          } else {
            void navigate(-1);
          }
        }}
        onSave={state.onSave}
        peek={
          state.editor === null || state.loaded === undefined ? (
            <div className="mx-4 mb-4 h-14 animate-pulse rounded-2xl bg-fill" />
          ) : (
            <ComposePeek
              form={state.editor.form}
              start={state.loaded.start}
              end={state.loaded.end}
              onChange={state.onChange}
            />
          )
        }
      >
        <DraftBody state={state} showTitleSection={false} />
      </ComposeSheet>
    );
  }

  return (
    <DetailPanel
      title={editing ? "Edit event" : "New event"}
      backLabel={backLabel}
      backTo="/"
      dismiss="close"
      motion="zoom"
      trailing={
        <ComposeSaveButton
          label={editing ? "Save" : "Add"}
          saving={state.saving}
          autoSaving={state.autoSaving}
          disabled={!state.draft.isSuccess}
          onSave={state.onSave}
        />
      }
    >
      <DraftBody state={state} />
    </DetailPanel>
  );
}
