import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

import type { DraftFormState } from "@/lib/draft-fields";
import type { GuestChip } from "@/lib/guests";

interface ComposeAvailability {
  guests: GuestChip[];
  setGuests: Dispatch<SetStateAction<GuestChip[]>>;
}

export const ComposeAvailabilityContext = createContext<ComposeAvailability | null>(null);

export function ComposeAvailabilityProvider({ children }: { children: ReactNode }) {
  const [guests, setGuests] = useState<GuestChip[]>([]);
  const value = useMemo(() => ({ guests, setGuests }), [guests]);

  return (
    <ComposeAvailabilityContext.Provider value={value}>
      {children}
    </ComposeAvailabilityContext.Provider>
  );
}

export function useComposeAvailability(): ComposeAvailability {
  const availability = useContext(ComposeAvailabilityContext);

  if (availability === null) {
    throw new Error("Compose availability must be used within the app shell");
  }

  return availability;
}

export function useDraftGuestAvailability(active: boolean, form: DraftFormState | null): void {
  const { setGuests } = useComposeAvailability();

  useEffect(() => {
    const next = active && form !== null ? [...form.requiredGuests, ...form.optionalGuests] : [];

    setGuests((current) =>
      current.length === next.length &&
      current.every((guest, index) => {
        const other = next[index];

        return (
          other !== undefined &&
          guest.email.toLowerCase() === other.email.toLowerCase() &&
          guest.name === other.name &&
          guest.valid === other.valid
        );
      })
        ? current
        : next,
    );
  }, [active, form, setGuests]);

  useEffect(
    () => () => {
      if (active) {
        setGuests([]);
      }
    },
    [active, setGuests],
  );
}
