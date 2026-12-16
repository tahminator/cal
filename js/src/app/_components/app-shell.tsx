import { UNSAFE_LocationContext, useLocation } from "react-router";

import { CalendarHeader } from "@/app/_components/calendar/calendar-header";
import { ReconnectBanner } from "@/app/_components/reconnect-banner";
import { TabBar } from "@/app/_components/tab-bar";
import { Toolbar } from "@/app/_components/toolbar";
import { PullIndicator } from "@/components/pull-indicator";
import { isTimeGridPath, viewForPath } from "@/lib/calendar-views";
import { useAppSync } from "@/lib/hooks/use-app-sync";
import { useBackgroundOutlet } from "@/lib/hooks/use-background-outlet";
import { TAB_BAR_CLEARANCE } from "@/lib/tab-bar";

const LocationProvider = UNSAFE_LocationContext.Provider;

function isOverlay(pathname: string): boolean {
  return (
    pathname === "/settings" ||
    pathname.startsWith("/settings/") ||
    pathname.startsWith("/events/") ||
    pathname === "/search" ||
    pathname.startsWith("/compose/") ||
    pathname === "/drafts"
  );
}

export function AppShell() {
  const { pullRef, pull, syncing, triggerSync, reauthAccount } = useAppSync();
  const { background, overlay } = useBackgroundOutlet(isOverlay);
  const location = useLocation();
  const backgroundPath = background?.context.location.pathname ?? location.pathname;
  const fullBleed = isTimeGridPath(backgroundPath);
  const view = viewForPath(backgroundPath);

  return (
    <div className="flex min-h-dvh flex-col">
      <Toolbar wide={fullBleed} onRefresh={triggerSync} refreshing={syncing} />
      <main
        ref={pullRef}
        className={`relative mx-auto flex w-full flex-1 flex-col pt-1 ${fullBleed ? "max-w-5xl gap-3" : "max-w-2xl gap-6 px-4"} ${TAB_BAR_CLEARANCE}`}
        style={{
          transform: pull.distance > 0 ? `translateY(${pull.distance}px)` : undefined,
          transition: pull.settling && !pull.reducedMotion ? "transform 200ms ease" : undefined,
        }}
      >
        <PullIndicator progress={pull.progress} refreshing={pull.phase === "refreshing"} />
        {reauthAccount === undefined ? null : <ReconnectBanner account={reauthAccount} />}
        {background === null ? null : (
          <LocationProvider value={background.context}>
            {view === null ? null : (
              <div className={fullBleed ? "px-4" : undefined}>
                <CalendarHeader view={view} shortcuts={overlay === null} />
              </div>
            )}
            {background.outlet}
          </LocationProvider>
        )}
      </main>
      {overlay === null ? <TabBar /> : null}
      {overlay}
    </div>
  );
}
