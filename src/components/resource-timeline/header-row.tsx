"use client";

import { forwardRef, useMemo, useRef, useEffect } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useResourceTimeline } from "./context";

// Timeline header row - contains sidebar spacer and grid header (sticky, outside scroll container)
export const TimelineHeaderRow = forwardRef<HTMLDivElement, { className?: string }>(
  ({ className, ...props }, ref) => {
    const { sidebarWidth, columns, columnWidth, rowHeight, view, scrollContainerRef } = useResourceTimeline();
    const headerScrollRef = useRef<HTMLDivElement>(null);

    // Grid header has month row + day row (except day view which only has hours row)
    const headerHeight = view === "day" ? rowHeight : rowHeight * 2;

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

    // Sync horizontal scroll with grid
    useEffect(() => {
      const gridScroll = scrollContainerRef.current;
      const headerScroll = headerScrollRef.current;

      if (!gridScroll || !headerScroll) return;

      const handleGridScroll = () => {
        headerScroll.scrollLeft = gridScroll.scrollLeft;
      };

      gridScroll.addEventListener('scroll', handleGridScroll);
      return () => gridScroll.removeEventListener('scroll', handleGridScroll);
    }, [scrollContainerRef]);

    return (
      <div
        ref={ref}
        className={cn(
          "resource-timeline-header-row sticky top-0 z-40 flex bg-background border-b",
          className
        )}
        {...props}
      >
        {/* Sidebar header spacer */}
        <div
          className="flex-shrink-0 border-r bg-muted/30"
          style={{ width: sidebarWidth, height: headerHeight }}
        />

        {/* Grid header */}
        <div className="flex-1 min-w-0">
          <div ref={headerScrollRef} className="overflow-hidden">
            <div style={{ minWidth: columns.length * columnWidth }}>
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
              <div className="flex" style={{ height: rowHeight }}>
                {columns.map((column, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex flex-col items-center justify-center border-r text-xs transition-colors",
                      column.isToday && "bg-primary/10",
                      column.isWeekend && !column.isToday && "bg-muted/40"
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
          </div>
        </div>
      </div>
    );
  }
);

TimelineHeaderRow.displayName = "ResourceTimeline.TimelineHeaderRow";

