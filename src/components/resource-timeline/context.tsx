"use client";

import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";
import {
  addDays,
  addWeeks,
  addMonths,
  subDays,
  subWeeks,
  subMonths,
  startOfDay,
  startOfWeek,
  startOfMonth,
  endOfDay,
  endOfWeek,
  endOfMonth,
  eachDayOfInterval,
  eachHourOfInterval,
  format,
  isToday,
  isWeekend,
} from "date-fns";
import type {
  TTimelineView,
  Resource,
  ResourceGroup,
  TimelineEvent,
  SelectionRange,
  TimelineColumn,
  TimelineContextState,
} from "./types";

const ResourceTimelineContext = createContext<TimelineContextState | null>(null);

export function useResourceTimeline(): TimelineContextState {
  const context = useContext(ResourceTimelineContext);
  if (!context) {
    throw new Error(
      "useResourceTimeline must be used within a ResourceTimeline.Root"
    );
  }
  return context;
}

// Helper to generate columns based on view
function generateColumns(
  view: TTimelineView,
  currentDate: Date
): { columns: TimelineColumn[]; start: Date; end: Date } {
  let start: Date;
  let end: Date;
  let columns: TimelineColumn[] = [];

  switch (view) {
    case "day": {
      start = startOfDay(currentDate);
      end = endOfDay(currentDate);
      const hours = eachHourOfInterval({ start, end });
      columns = hours.map((hour) => ({
        date: hour,
        label: format(hour, "HH:mm"),
        isToday: isToday(hour),
        isWeekend: isWeekend(hour),
      }));
      break;
    }
    case "week": {
      start = startOfWeek(currentDate, { weekStartsOn: 1 });
      end = endOfWeek(currentDate, { weekStartsOn: 1 });
      const days = eachDayOfInterval({ start, end });
      columns = days.map((day) => ({
        date: day,
        label: format(day, "EEE"),
        subLabel: format(day, "d"),
        isToday: isToday(day),
        isWeekend: isWeekend(day),
      }));
      break;
    }
    case "month": {
      start = startOfMonth(currentDate);
      end = endOfMonth(currentDate);
      const monthDays = eachDayOfInterval({ start, end });
      columns = monthDays.map((day) => ({
        date: day,
        label: format(day, "EEE").charAt(0) + format(day, "EEE").charAt(1) + format(day, "EEE").charAt(2) + ".",
        subLabel: format(day, "d"),
        isToday: isToday(day),
        isWeekend: isWeekend(day),
      }));
      break;
    }
    case "3months": {
      start = startOfMonth(currentDate);
      end = endOfMonth(addMonths(currentDate, 2));
      const threeMonthsDays = eachDayOfInterval({ start, end });
      columns = threeMonthsDays.map((day) => ({
        date: day,
        label: format(day, "EEE").charAt(0) + format(day, "EEE").charAt(1) + format(day, "EEE").charAt(2) + ".",
        subLabel: format(day, "d"),
        isToday: isToday(day),
        isWeekend: isWeekend(day),
      }));
      break;
    }
  }

  return { columns, start, end };
}

// Get minimum column width based on view
function getMinColumnWidth(view: TTimelineView): number {
  switch (view) {
    case "day":
      return 50;
    case "week":
      return 100;
    case "month":
      return 35;
    case "3months":
      return 30;
    default:
      return 40;
  }
}

interface ResourceTimelineProviderProps {
  children: React.ReactNode;
  defaultView?: TTimelineView;
  defaultDate?: Date;
  resources: Resource[];
  resourceGroups?: ResourceGroup[];
  events: TimelineEvent[];
  highlightWeekends?: boolean;
  onRangeSelect?: (range: SelectionRange) => void;
  onEventClick?: (event: TimelineEvent) => void;
  onEventMove?: (eventId: string, startAt: Date, endAt: Date) => void;
  onEventResize?: (eventId: string, startAt: Date, endAt: Date) => void;
}

export function ResourceTimelineProvider({
  children,
  defaultView = "month",
  defaultDate = new Date(),
  resources,
  resourceGroups = [],
  events,
  highlightWeekends = false,
  onRangeSelect,
  onEventClick,
  onEventMove,
  onEventResize,
}: ResourceTimelineProviderProps) {
  const [view, setView] = useState<TTimelineView>(defaultView);
  const [currentDate, setCurrentDate] = useState<Date>(defaultDate);
  const [selection, setSelection] = useState<SelectionRange | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  // Initialize all groups as collapsed by default
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => 
    new Set(resourceGroups.map(group => group.id))
  );
  const [gridContainerWidth, setGridContainerWidth] = useState<number>(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Toggle collapse state for a group
  const toggleGroupCollapse = useCallback((groupId: string) => {
    setCollapsedGroups((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  }, []);

  // Check if a group is collapsed
  const isGroupCollapsed = useCallback(
    (groupId: string) => collapsedGroups.has(groupId),
    [collapsedGroups]
  );

  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
    // Scroll the timeline to show today at the start
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, []);

  const goToPrevious = useCallback(() => {
    setCurrentDate((prev) => {
      switch (view) {
        case "day":
          return subDays(prev, 1);
        case "week":
          return subWeeks(prev, 1);
        case "month":
          return subMonths(prev, 1);
        case "3months":
          return subMonths(prev, 3);
        default:
          return prev;
      }
    });
  }, [view]);

  const goToNext = useCallback(() => {
    setCurrentDate((prev) => {
      switch (view) {
        case "day":
          return addDays(prev, 1);
        case "week":
          return addWeeks(prev, 1);
        case "month":
          return addMonths(prev, 1);
        case "3months":
          return addMonths(prev, 3);
        default:
          return prev;
      }
    });
  }, [view]);

  const { columns, start: dateRangeStart, end: dateRangeEnd } = useMemo(
    () => generateColumns(view, currentDate),
    [view, currentDate]
  );

  // Calculate dynamic column width: fill available space but respect minimum width
  const columnWidth = useMemo(() => {
    const minWidth = getMinColumnWidth(view);
    if (gridContainerWidth === 0 || columns.length === 0) {
      return minWidth;
    }
    const dynamicWidth = gridContainerWidth / columns.length;
    return Math.max(minWidth, dynamicWidth);
  }, [view, gridContainerWidth, columns.length]);

  const contextValue = useMemo<TimelineContextState>(
    () => ({
      view,
      setView,
      currentDate,
      setCurrentDate,
      goToToday,
      goToPrevious,
      goToNext,
      dateRangeStart,
      dateRangeEnd,
      resources,
      resourceGroups,
      events,
      selection,
      setSelection,
      isSelecting,
      setIsSelecting,
      columns,
      columnWidth,
      rowHeight: 48,
      sidebarWidth: 200,
      highlightWeekends,
      setGridContainerWidth,
      collapsedGroups,
      toggleGroupCollapse,
      isGroupCollapsed,
      onRangeSelect,
      onEventClick,
      onEventMove,
      onEventResize,
      scrollContainerRef,
    }),
    [
      view,
      currentDate,
      goToToday,
      goToPrevious,
      goToNext,
      dateRangeStart,
      dateRangeEnd,
      resources,
      resourceGroups,
      events,
      selection,
      isSelecting,
      columns,
      columnWidth,
      highlightWeekends,
      setGridContainerWidth,
      collapsedGroups,
      toggleGroupCollapse,
      isGroupCollapsed,
      onRangeSelect,
      onEventClick,
      onEventMove,
      onEventResize,
    ]
  );

  return (
    <ResourceTimelineContext.Provider value={contextValue}>
      {children}
    </ResourceTimelineContext.Provider>
  );
}

