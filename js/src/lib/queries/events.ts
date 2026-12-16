import { keepPreviousData, useQueryClient } from "@tanstack/react-query";

import { $api } from "@/lib/api/client";
import type { Event, EventList } from "@/lib/types/api";

export interface EventsRangeParams {
  from: string;
  to: string;
  account?: string | undefined;
  calendar?: string | undefined;
  enabled?: boolean;
}

export function useEventsRange({ from, to, account, calendar, enabled = true }: EventsRangeParams) {
  return $api.useQuery(
    "get",
    "/api/events",
    {
      params: {
        query: {
          from,
          to,
          ...(account !== undefined && account !== "" && account !== "all" ? { account } : {}),
          ...(calendar !== undefined && calendar !== "" ? { calendar } : {}),
        },
      },
    },
    {
      enabled,
      staleTime: 60_000,
      placeholderData: keepPreviousData,
    },
  );
}

export function useEvent(eventId: string) {
  return $api.useQuery(
    "get",
    "/api/events/{eventId}",
    { params: { path: { eventId } } },
    { enabled: eventId !== "" },
  );
}

export function usePrimeEvent() {
  const queryClient = useQueryClient();

  return (event: Event) => {
    const { queryKey } = $api.queryOptions("get", "/api/events/{eventId}", {
      params: { path: { eventId: event.id } },
    });

    if (queryClient.getQueryData(queryKey) === undefined) {
      queryClient.setQueryData(queryKey, event, { updatedAt: 0 });
    }
  };
}

export function useOpenEvent() {
  const queryClient = useQueryClient();

  return $api.useMutation("post", "/api/events/open", {
    onSuccess: (event) => {
      if (event.id !== "") {
        queryClient.setQueryData(
          $api.queryOptions("get", "/api/events/{eventId}", {
            params: { path: { eventId: event.id } },
          }).queryKey,
          event,
        );
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["get", "/api/events"] }),
  });
}

export function useRespondToEvent() {
  const queryClient = useQueryClient();

  return $api.useMutation("post", "/api/events/{eventId}/rsvp", {
    onSuccess: (event, variables) => {
      queryClient.setQueryData(
        $api.queryOptions("get", "/api/events/{eventId}", {
          params: { path: { eventId: variables.params.path.eventId } },
        }).queryKey,
        event,
      );
    },
    onSettled: async (_data, _err, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/api/events"] }),
        queryClient.invalidateQueries({
          queryKey: $api.queryOptions("get", "/api/events/{eventId}", {
            params: { path: { eventId: variables.params.path.eventId } },
          }).queryKey,
        }),
      ]);
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return $api.useMutation("delete", "/api/events/{eventId}", {
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/api/events"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/api/events/search"] }),
      ]);
    },
  });
}

export function useMoveEventLocally() {
  const queryClient = useQueryClient();

  return (event: Event, start: Date, end: Date) => {
    const snapshot = queryClient.getQueriesData<EventList>({ queryKey: ["get", "/api/events"] });

    queryClient.setQueriesData<EventList>({ queryKey: ["get", "/api/events"] }, (list) =>
      list?.items === undefined
        ? list
        : {
            ...list,
            items: list.items.map((item) =>
              item.id === event.id
                ? { ...item, start: start.toISOString(), end: end.toISOString() }
                : item,
            ),
          },
    );

    return () => {
      for (const [key, data] of snapshot) {
        queryClient.setQueryData(key, data);
      }
    };
  };
}
