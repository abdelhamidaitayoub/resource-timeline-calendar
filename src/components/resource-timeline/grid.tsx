"use client";

import { forwardRef, useMemo, useEffect, useRef, useCallback } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Scroller } from "@/components/ui/scroller";
import { useResourceTimeline } from "./context";
import type {
  ResourceTimelineBodyProps,
  ResourceTimelineGridProps,
  ResourceTimelineGridHeaderProps,
  ResourceTimelineGridRowProps,
  ResourceTimelineGridGroupRowProps,
} from "./types";

// Body container (wraps sidebar + grid) - scrolls vertically when content exceeds available height
export const Body = forwardRef<HTMLDivElement, ResourceTimelineBodyProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "resource-timeline-body flex flex-1 min-h-0 overflow-y-auto overflow-x-hidden",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Body.displayName = "ResourceTimeline.Body";

// Grid container with horizontal scroller
export const Grid = forwardRef<HTMLDivElement, ResourceTimelineGridProps>(
  ({ children, className, ...props }, ref) => {
    const { scrollContainerRef, columns, columnWidth, setGridContainerWidth } = useResourceTimeline();
    const containerRef = useRef<HTMLDivElement>(null);
    
    // Calculate minimum width to ensure scrolling
    const minWidth = columns.length * columnWidth;

    // Measure container width and update context for dynamic column sizing
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const updateWidth = () => {
        const width = container.clientWidth;
        setGridContainerWidth(width);
      };

      // Initial measurement
      updateWidth();

      // Observe resize
      const resizeObserver = new ResizeObserver(() => {
        updateWidth();
      });
      resizeObserver.observe(container);

      return () => {
        resizeObserver.disconnect();
      };
    }, [setGridContainerWidth]);

    // Trigger scroll visibility update after content renders
    useEffect(() => {
      const container = scrollContainerRef.current;
      if (container) {
        // Use requestAnimationFrame to ensure layout is complete
        requestAnimationFrame(() => {
          container.dispatchEvent(new Event("scroll"));
        });
      }
    }, [scrollContainerRef, columns.length]);

    return (
      <div
        ref={(node) => {
          // Handle both refs
          (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
          if (typeof ref === "function") {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
        }}
        className={cn("resource-timeline-grid flex-1 min-w-0", className)}
        {...props}
      >
        <Scroller
          ref={scrollContainerRef}
          orientation="horizontal"
          size={60}
          hideScrollbar
          scrollStep={200}
        >
          <div 
            className="relative" 
            style={{ minWidth: `${minWidth}px` }}
          >
            {children}
          </div>
        </Scroller>
      </div>
    );
  }
);

Grid.displayName = "ResourceTimeline.Grid";

// Grid header with month labels and day columns
export const GridHeader = forwardRef<
  HTMLDivElement,
  ResourceTimelineGridHeaderProps
>(({ className, ...props }, ref) => {
  const { columns, columnWidth, rowHeight, view, highlightWeekends } = useResourceTimeline();

  // Group columns by month for month headers
  const monthGroups = useMemo(() => {
    if (view === "day") {
      return null; // No month grouping for day view
    }

    const groups: { month: string; startIndex: number; count: number }[] = [];
    let currentMonth = "";
    let currentStartIndex = 0;
    let currentCount = 0;

    columns.forEach((col, index) => {
      const monthLabel = format(col.date, "MMMM yyyy", { locale: fr });
      const capitalizedMonth =
        monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);

      if (capitalizedMonth !== currentMonth) {
        if (currentMonth) {
          groups.push({
            month: currentMonth,
            startIndex: currentStartIndex,
            count: currentCount,
          });
        }
        currentMonth = capitalizedMonth;
        currentStartIndex = index;
        currentCount = 1;
      } else {
        currentCount++;
      }
    });

    // Push last group
    if (currentMonth) {
      groups.push({
        month: currentMonth,
        startIndex: currentStartIndex,
        count: currentCount,
      });
    }

    return groups;
  }, [columns, view]);

  return (
    <div
      ref={ref}
      className={cn(
        "resource-timeline-grid-header sticky top-0 z-30 bg-background",
        className
      )}
      {...props}
    >
      {/* Month row (except for day view) */}
      {monthGroups && (
        <div className="flex border-b" style={{ height: rowHeight }}>
          {monthGroups.map((group, index) => (
            <div
              key={`${group.month}-${index}`}
              className="flex items-center justify-center border-r bg-muted/50 font-medium text-muted-foreground text-sm"
              style={{ width: columnWidth * group.count }}
            >
              {group.month}
            </div>
          ))}
        </div>
      )}

      {/* Day/Hour columns row */}
      <div className="flex border-b" style={{ height: rowHeight }}>
        {columns.map((column, index) => (
          <div
            key={index}
            className={cn(
              "flex flex-col items-center justify-center border-r text-xs transition-colors",
              column.isToday && "bg-primary/10",
              highlightWeekends && column.isWeekend && !column.isToday && "bg-muted/40"
            )}
            style={{ width: columnWidth }}
          >
            {view === "day" ? (
              <span className={cn("font-medium", column.isToday && "text-primary")}>
                {column.label}
              </span>
            ) : (
              <>
                <span className="text-muted-foreground">{column.label}</span>
                {column.subLabel && (
                  <span
                    className={cn(
                      "font-semibold",
                      column.isToday && "text-primary"
                    )}
                  >
                    {column.subLabel}
                  </span>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

GridHeader.displayName = "ResourceTimeline.GridHeader";

// Grid row for a resource - hides when its group is collapsed
export const GridRow = forwardRef<HTMLDivElement, ResourceTimelineGridRowProps>(
  ({ resourceId, groupId, disabled, children, className, ...props }, ref) => {
    const { columns, columnWidth, rowHeight, onRangeSelect, isGroupCollapsed, highlightWeekends } =
      useResourceTimeline();

    // If the row belongs to a collapsed group, don't render it
    if (groupId && isGroupCollapsed(groupId)) {
      return null;
    }

    return (
      <div
        ref={ref}
        data-resource-id={resourceId}
        data-disabled={disabled || undefined}
        className={cn(
          "resource-timeline-grid-row relative flex",
          disabled && "opacity-50",
          className
        )}
        style={{ height: rowHeight }}
        {...props}
      >
        {/* Background cells */}
        {columns.map((column, index) => (
          <div
            key={index}
            data-date={column.date.toISOString()}
            className={cn(
              "flex-shrink-0 border-b border-r transition-colors",
              column.isToday && "bg-primary/5",
              highlightWeekends && column.isWeekend && !column.isToday && "bg-muted/30",
              !disabled && onRangeSelect && "cursor-pointer hover:bg-accent/50",
              disabled && "cursor-not-allowed"
            )}
            style={{ width: columnWidth, height: rowHeight }}
          />
        ))}
        {/* Events layer */}
        <div className="pointer-events-none absolute inset-0">
          <div className="relative h-full pointer-events-auto">{children}</div>
        </div>
      </div>
    );
  }
);

GridRow.displayName = "ResourceTimeline.GridRow";

// Grid group row (for category headers in the grid) - always visible for visual sync with sidebar
// Group rows are always non-selectable
export const GridGroupRow = forwardRef<
  HTMLDivElement,
  ResourceTimelineGridGroupRowProps
>(({ groupId, className, ...props }, ref) => {
  const { columns, columnWidth, rowHeight } = useResourceTimeline();
  const totalWidth = columns.length * columnWidth;

  return (
    <div
      ref={ref}
      data-group-id={groupId}
      data-disabled="true"
      className={cn(
        "resource-timeline-grid-group-row flex bg-muted/30 cursor-not-allowed",
        className
      )}
      style={{ height: rowHeight, width: totalWidth }}
      {...props}
    />
  );
});

GridGroupRow.displayName = "ResourceTimeline.GridGroupRow";
