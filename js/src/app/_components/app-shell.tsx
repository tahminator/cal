import { UNSAFE_LocationContext } from "react-router";

import { CalendarHeader } from "@/app/_components/calendar/calendar-header";
import { ReconnectBanner } from "@/app/_components/reconnect-banner";
import { TabBar } from "@/app/_components/tab-bar";
import { Toolbar } from "@/app/_components/toolbar";
import { PullIndicator } from "@/components/pull-indicator";
import { useAppSync } from "@/lib/hooks/use-app-sync";
import { useShellLocation } from "@/lib/hooks/use-shell-location";
import { TAB_BAR_CLEARANCE } from "@/lib/tab-bar";

const LocationProvider = UNSAFE_LocationContext.Provider;

export function AppShell() {
  const { pullRef, pull, syncing, triggerSync, reauthAccount } = useAppSync();
  const { background, overlay, fullBleed, view } = useShellLocation();

  return (
    <div className="flex min-h-dvh flex-col">
      <Toolbar view={view} wide={fullBleed} onRefresh={triggerSync} refreshing={syncing} />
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
      <TabBar hidden={overlay !== null} />
      {overlay}
    </div>
  );
}
