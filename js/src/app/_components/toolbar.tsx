import { ToolbarActions } from "@/app/_components/toolbar-actions";
import { useIsScrolled } from "@/lib/hooks/use-is-scrolled";
import { cn } from "@/lib/utils";

interface ToolbarProps {
  wide: boolean;
  onRefresh?: (() => void) | undefined;
  refreshing?: boolean;
}

export function Toolbar({ wide, onRefresh, refreshing = false }: ToolbarProps) {
  const scrolled = useIsScrolled();

  return (
    <header
      className={cn(
        "sticky top-0 z-20 border-b border-transparent pt-[env(safe-area-inset-top)] transition-[background-color,border-color] duration-250",
        scrolled && "toolbar-uniform",
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-13.5 items-center justify-end px-4",
          wide ? "max-w-5xl" : "max-w-2xl",
        )}
      >
        <ToolbarActions refreshing={refreshing} onRefresh={onRefresh} />
      </div>
    </header>
  );
}
