import { ComposeForm } from "@/app/compose/_components/compose-form";
import { ErrorState } from "@/components/error-state";
import { FormCardSkeleton } from "@/components/skeletons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { useDraftEditor } from "@/lib/hooks/use-draft-editor";
import { useCalendars } from "@/lib/queries/calendars";

export function DraftBody({
  state,
  showTitleSection = true,
}: {
  state: ReturnType<typeof useDraftEditor>;
  showTitleSection?: boolean;
}) {
  const calendars = useCalendars();

  if (state.draft.isError) {
    return (
      <ErrorState
        title="Couldn’t load draft"
        error={state.draft.error}
        onRetry={state.draft.refetch}
      />
    );
  }

  if (state.draft.isPending || state.loaded === undefined || state.editor === null) {
    return <FormCardSkeleton />;
  }

  return (
    <>
      <ComposeForm
        draft={state.loaded}
        form={state.editor.form}
        calendars={calendars.data?.items ?? []}
        deleting={state.deleting}
        showTitleSection={showTitleSection}
        onChange={state.onChange}
        onDelete={state.onDelete}
      />
      <AlertDialog open={state.editor.conflictOpen} onOpenChange={state.setConflictOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Draft updated elsewhere</AlertDialogTitle>
            <AlertDialogDescription>
              This draft was changed in another session or window. Reload the latest version to
              continue editing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => {
                void state.reloadDraft();
              }}
            >
              Reload draft
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
