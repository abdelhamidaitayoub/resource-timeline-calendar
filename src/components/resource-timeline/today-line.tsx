"use client";

import { forwardRef, useMemo, useEffect, useState } from "react";
import {
  differenceInDays,
  startOfDay,
  isWithinInterval,
  addDays,
} from "date-fns";
import { cn } from "@/lib/utils";
import { useResourceTimeline } from "./context";
import type { ResourceTimelineTodayLineProps } from "./types";

export const TodayLine = forwardRef<HTMLDivElement, ResourceTimelineTodayLineProps>(
  ({ className, ...props }, ref) => {
    const { columns, columnWidth, view } = useResourceTimeline();

    const [now, setNow] = useState(new Date());

    // Update current time every minute
    useEffect(() => {
      const interval = setInterval(() => {
        setNow(new Date());
      }, 60000); // Update every minute

      return () => clearInterval(interval);
    }, []);

    const position = useMemo(() => {
      if (columns.length === 0) return null;

      const rangeStart = columns[0].date;
      const rangeEnd = addDays(columns[columns.length - 1].date, 1);

      // Check if today is in the visible range
      if (!isWithinInterval(now, { start: rangeStart, end: rangeEnd })) {
        return null;
      }

      let left: number;

      if (view === "day") {
        // Calculate position based on hours and minutes
        const currentHour = now.getHours() + now.getMinutes() / 60;
        left = currentHour * columnWidth;
      } else {
        // Calculate position based on days
        const daysFromStart = differenceInDays(startOfDay(now), startOfDay(rangeStart));
        // Add fraction of current day
        const currentHour = now.getHours();
        const dayFraction = currentHour / 24;
        left = (daysFromStart + dayFraction) * columnWidth;
      }

      return left;
    }, [columns, columnWidth, view, now]);

    if (position === null) return null;

    return (
      <div
        ref={ref}
        className={cn(
          "absolute top-0 bottom-0 z-30 pointer-events-none",
          className
        )}
        style={{ left: `${position}px` }}
        {...props}
      >
        {/* Triangle marker at top */}
        <div
          className="absolute -top-0 -translate-x-1/2"
          style={{
            width: 0,
            height: 0,
            borderLeft: "6px solid transparent",
            borderRight: "6px solid transparent",
            borderTop: "8px solid #ef4444",
          }}
        />
        {/* Vertical line */}
        <div className="absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-red-500" />
      </div>
    );
  }
);

TodayLine.displayName = "ResourceTimeline.TodayLine";
