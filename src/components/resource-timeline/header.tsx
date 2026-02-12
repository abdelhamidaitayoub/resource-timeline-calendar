"use client";

import { forwardRef, memo, useMemo } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Columns,
  Grid3X3,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useResourceTimeline } from "./context";
import type {
  ResourceTimelineHeaderProps,
  ResourceTimelineNavigationProps,
  ResourceTimelineViewTabsProps,
  ResourceTimelineDateRangeProps,
  ResourceTimelineTodayButtonProps,
  TTimelineView,
} from "./types";

// Header container
export const Header = forwardRef<HTMLDivElement, ResourceTimelineHeaderProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "resource-timeline-header flex flex-col gap-4 border-b p-4 lg:flex-row lg:items-center lg:justify-between",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Header.displayName = "ResourceTimeline.Header";

// Today button - calendar-style with month/day
export const TodayButton = forwardRef<
  HTMLButtonElement,
  ResourceTimelineTodayButtonProps
>(({ className, ...props }, ref) => {
  const { goToToday } = useResourceTimeline();
  const today = new Date();

  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "flex size-14 flex-col items-start overflow-hidden rounded-lg border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        className
      )}
      onClick={goToToday}
      {...props}
    >
      <span className="flex h-6 w-full items-center justify-center bg-primary text-center font-semibold text-primary-foreground text-xs">
        {format(today, "MMM", { locale: fr }).toUpperCase()}
      </span>
      <span className="flex w-full items-center justify-center font-bold text-lg">{today.getDate()}</span>
    </button>
  );
});

TodayButton.displayName = "ResourceTimeline.TodayButton";

// Date navigator with event count
interface DateNavigatorProps extends ResourceTimelineDateRangeProps {
  eventCount?: number;
}

export const DateRange = forwardRef<HTMLDivElement, DateNavigatorProps>(
  ({ className, eventCount, ...props }, ref) => {
    const {
      currentDate,
      dateRangeStart,
      dateRangeEnd,
      goToPrevious,
      goToNext,
      events,
    } = useResourceTimeline();

    // Count events in current range
    const eventsInRange = useMemo(() => {
      if (eventCount !== undefined) return eventCount;
      return events.filter(
        (event) =>
          event.startAt <= dateRangeEnd && event.endAt >= dateRangeStart
      ).length;
    }, [events, dateRangeStart, dateRangeEnd, eventCount]);

    // Format month and year
    const monthYear = useMemo(() => {
      const month = format(currentDate, "MMMM", { locale: fr });
      const year = format(currentDate, "yyyy");
      return `${month.charAt(0).toUpperCase() + month.slice(1)} ${year}`;
    }, [currentDate]);

    // Format date range
    const rangeText = useMemo(() => {
      const startDay = format(dateRangeStart, "d");
      const startMonth = format(dateRangeStart, "MMM", { locale: fr });
      const endDay = format(dateRangeEnd, "d");
      const endMonth = format(dateRangeEnd, "MMM", { locale: fr });
      const year = format(dateRangeEnd, "yyyy");

      if (startMonth === endMonth) {
        return `${startDay} - ${endDay} ${startMonth} ${year}`;
      }
      return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${year}`;
    }, [dateRangeStart, dateRangeEnd]);

    return (
      <div ref={ref} className={cn("space-y-0.5", className)} {...props}>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-lg">{monthYear}</span>
          <Badge variant="outline" className="transition-all">
            {eventsInRange} réservations
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6 transition-transform hover:scale-105 active:scale-95"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <p className="text-muted-foreground text-sm">{rangeText}</p>

          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6 transition-transform hover:scale-105 active:scale-95"
            onClick={goToNext}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }
);

DateRange.displayName = "ResourceTimeline.DateRange";

// Navigation arrows (standalone version)
export const Navigation = forwardRef<
  HTMLDivElement,
  ResourceTimelineNavigationProps
>(({ className, ...props }, ref) => {
  const { goToPrevious, goToNext } = useResourceTimeline();

  return (
    <div
      ref={ref}
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 transition-transform hover:scale-105 active:scale-95"
        onClick={goToPrevious}
        aria-label="Précédent"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 transition-transform hover:scale-105 active:scale-95"
        onClick={goToNext}
        aria-label="Suivant"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
});

Navigation.displayName = "ResourceTimeline.Navigation";

// Horizontal scroll navigation for the grid
export const HorizontalNavigation = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { scrollContainerRef, columnWidth } = useResourceTimeline();

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      const scrollAmount = columnWidth * 7; // Scroll by 7 columns (1 week)
      scrollContainerRef.current.scrollBy({
        left: -scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      const scrollAmount = columnWidth * 7; // Scroll by 7 columns (1 week)
      scrollContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div
      ref={ref}
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 transition-transform hover:scale-105 active:scale-95"
        onClick={scrollLeft}
        aria-label="Défiler à gauche"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 transition-transform hover:scale-105 active:scale-95"
        onClick={scrollRight}
        aria-label="Défiler à droite"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
});

HorizontalNavigation.displayName = "ResourceTimeline.HorizontalNavigation";

// View tabs with icons
const viewTabs: {
  name: string;
  value: TTimelineView;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    name: "Jour",
    value: "day",
    icon: ({ className }) => <CalendarDays className={className} />,
  },
  {
    name: "Semaine",
    value: "week",
    icon: ({ className }) => <Columns className={className} />,
  },
  {
    name: "Mois",
    value: "month",
    icon: ({ className }) => <Grid3X3 className={className} />,
  },
  {
    name: "3 Mois",
    value: "3months",
    icon: ({ className }) => <LayoutGrid className={className} />,
  },
];

export const ViewTabs = memo(
  forwardRef<HTMLDivElement, ResourceTimelineViewTabsProps>(
    ({ className, ...props }, ref) => {
      const { view, setView } = useResourceTimeline();

      return (
        <div ref={ref} className={className} {...props}>
          <Tabs
            value={view}
            onValueChange={(value) => setView(value as TTimelineView)}
            className="w-full gap-4 sm:w-auto"
          >
            <TabsList className="h-auto w-full gap-2">
              {viewTabs.map(({ icon: Icon, name, value }) => {
                const isActive = view === value;

                return (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-md px-3 transition-all",
                      isActive && "flex-1"
                    )}
                    style={{
                      width: isActive ? 100 : 32,
                      transition: "width 0.2s ease-out",
                    }}
                  >
                    <Icon className="h-4 w-4 shrink-0 " />
                    {isActive && (
                      <span>{name}</span>
                    )}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>
      );
    }
  )
);

ViewTabs.displayName = "ResourceTimeline.ViewTabs";
