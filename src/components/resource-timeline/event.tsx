"use client";

import { forwardRef, useMemo, useState, useCallback, useRef } from "react";
import {
  differenceInDays,
  addDays,
  addHours,
  startOfDay,
} from "date-fns";
import { cn } from "@/lib/utils";
import { useResourceTimeline } from "./context";
import type { ResourceTimelineEventProps, TimelineEvent } from "./types";

// Calculate event position and width based on dates
function useEventPosition(startAt: Date, endAt: Date) {
  const { columns, columnWidth, view } =
    useResourceTimeline();

  return useMemo(() => {
    if (columns.length === 0) return { left: 0, width: 0, visible: false };

    const rangeStart = columns[0].date;
    const rangeEnd = columns[columns.length - 1].date;

    // Check if event is visible in current range
    if (endAt < rangeStart || startAt > rangeEnd) {
      return { left: 0, width: 0, visible: false };
    }

    // Clamp event dates to visible range
    const visibleStart = startAt < rangeStart ? rangeStart : startAt;
    const visibleEnd = endAt > rangeEnd ? rangeEnd : endAt;

    let left: number;
    let width: number;

    if (view === "day") {
      // Hours-based calculation
      const startHour = visibleStart.getHours() + visibleStart.getMinutes() / 60;
      const endHour = visibleEnd.getHours() + visibleEnd.getMinutes() / 60;
      left = startHour * columnWidth;
      width = Math.max((endHour - startHour) * columnWidth, columnWidth / 2);
    } else {
      // Days-based calculation
      const startOffset = differenceInDays(startOfDay(visibleStart), startOfDay(rangeStart));
      const duration = differenceInDays(startOfDay(visibleEnd), startOfDay(visibleStart)) + 1;
      left = startOffset * columnWidth;
      width = Math.max(duration * columnWidth, columnWidth);
    }

    return { left, width, visible: true };
  }, [columns, columnWidth, view, startAt, endAt]);
}

// Main Event component with native drag-and-drop
export const Event = forwardRef<HTMLDivElement, ResourceTimelineEventProps>(
  ({ event, children, className, ...props }, ref) => {
    const {
      onEventClick,
      onEventMove,
      rowHeight,
      columnWidth,
      view,
      columns,
    } = useResourceTimeline();

    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const resizeDirection = useRef<"left" | "right" | null>(null);
    const initialMouseX = useRef(0);
    const initialWidth = useRef(0);
    const initialLeft = useRef(0);

    const { left, width, visible } = useEventPosition(event.startAt, event.endAt);

    const handleClick = useCallback(
      (e: React.MouseEvent) => {
        if (isDragging || isResizing) return;
        e.stopPropagation();
        onEventClick?.(event);
      },
      [onEventClick, event, isDragging, isResizing]
    );

    // Native Drag handlers
    const handleDragStart = useCallback(
      (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData("application/json", JSON.stringify({
          eventId: event.id,
          resourceId: event.resourceId,
          startAt: event.startAt.toISOString(),
          endAt: event.endAt.toISOString(),
        }));
        e.dataTransfer.effectAllowed = "move";
        setIsDragging(true);
      },
      [event]
    );

    const handleDragEnd = useCallback(() => {
      setIsDragging(false);
    }, []);

    // Resize handlers
    const handleResizeStart = useCallback(
      (e: React.MouseEvent, direction: "left" | "right") => {
        e.preventDefault();
        e.stopPropagation();
        setIsResizing(true);
        resizeDirection.current = direction;
        initialMouseX.current = e.clientX;
        initialWidth.current = width;
        initialLeft.current = left;

        const handleMouseMove = (moveEvent: MouseEvent) => {
          const deltaX = moveEvent.clientX - initialMouseX.current;
          const columnsMoved = Math.round(deltaX / columnWidth);

          if (columnsMoved === 0) return;

          let newStartAt = event.startAt;
          let newEndAt = event.endAt;

          if (direction === "left") {
            if (view === "day") {
              newStartAt = addHours(event.startAt, columnsMoved);
            } else {
              newStartAt = addDays(event.startAt, columnsMoved);
            }
            // Don't allow start to go past end
            if (newStartAt >= event.endAt) return;
          } else {
            if (view === "day") {
              newEndAt = addHours(event.endAt, columnsMoved);
            } else {
              newEndAt = addDays(event.endAt, columnsMoved);
            }
            // Don't allow end to go before start
            if (newEndAt <= event.startAt) return;
          }

          onEventMove?.(event.id, newStartAt, newEndAt);
        };

        const handleMouseUp = () => {
          setIsResizing(false);
          resizeDirection.current = null;
          document.removeEventListener("mousemove", handleMouseMove);
          document.removeEventListener("mouseup", handleMouseUp);
        };

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);
      },
      [event, width, left, columnWidth, view, onEventMove]
    );

    if (!visible) return null;

    const eventColor = event.color || "#3B82F6";

    return (
      <div
        ref={ref}
        className={cn(
          "absolute top-1 bottom-1 rounded-md cursor-pointer group select-none z-10",
          "transition-shadow hover:shadow-lg hover:z-20",
          isDragging && "opacity-50 cursor-grabbing shadow-xl z-30",
          isResizing && "z-30",
          className
        )}
        style={{
          left: `${left}px`,
          width: `${width}px`,
          backgroundColor: eventColor,
        }}
        onClick={handleClick}
        draggable={!isResizing}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        {...props}
      >
        {/* Event content */}
        <div className="flex h-full items-center overflow-hidden px-2">
          {children ?? (
            <span className="truncate font-medium text-white text-xs">
              {event.title}
            </span>
          )}
        </div>

        {/* Stripe pattern overlay */}
        <div
          className="pointer-events-none absolute inset-0 rounded-md opacity-20"
          style={{
            background: `repeating-linear-gradient(
              -45deg,
              transparent,
              transparent 4px,
              rgba(255,255,255,0.3) 4px,
              rgba(255,255,255,0.3) 8px
            )`,
          }}
        />

        {/* Left resize handle */}
        {onEventMove && (
          <div
            className="absolute top-0 bottom-0 left-0 w-2 cursor-col-resize opacity-0 transition-opacity group-hover:opacity-100"
            onMouseDown={(e) => handleResizeStart(e, "left")}
          >
            <div className="absolute top-1/2 left-0.5 h-4 w-1 -translate-y-1/2 rounded-full bg-white/80" />
          </div>
        )}

        {/* Right resize handle */}
        {onEventMove && (
          <div
            className="absolute top-0 right-0 bottom-0 w-2 cursor-col-resize opacity-0 transition-opacity group-hover:opacity-100"
            onMouseDown={(e) => handleResizeStart(e, "right")}
          >
            <div className="absolute top-1/2 right-0.5 h-4 w-1 -translate-y-1/2 rounded-full bg-white/80" />
          </div>
        )}
      </div>
    );
  }
);

Event.displayName = "ResourceTimeline.Event";

// Droppable area for receiving dragged events
interface DroppableRowProps {
  resourceId: string;
  children: React.ReactNode;
  className?: string;
}

export const DroppableRow = forwardRef<HTMLDivElement, DroppableRowProps>(
  ({ resourceId, children, className }, ref) => {
    const { columns, columnWidth, view, onEventMove } = useResourceTimeline();
    const [isOver, setIsOver] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setIsOver(true);
    }, []);

    const handleDragLeave = useCallback(() => {
      setIsOver(false);
    }, []);

    const handleDrop = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault();
        setIsOver(false);

        const data = e.dataTransfer.getData("application/json");
        if (!data) return;

        try {
          const eventData = JSON.parse(data) as {
            eventId: string;
            resourceId: string;
            startAt: string;
            endAt: string;
          };

          // Calculate where the event was dropped
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const columnIndex = Math.floor(x / columnWidth);
          const targetColumn = columns[columnIndex];

          if (!targetColumn) return;

          // Calculate duration
          const originalStart = new Date(eventData.startAt);
          const originalEnd = new Date(eventData.endAt);
          const duration = originalEnd.getTime() - originalStart.getTime();

          // Calculate new dates
          let newStartAt: Date;
          let newEndAt: Date;

          if (view === "day") {
            newStartAt = new Date(targetColumn.date);
            newStartAt.setHours(columnIndex, 0, 0, 0);
          } else {
            newStartAt = startOfDay(targetColumn.date);
          }
          newEndAt = new Date(newStartAt.getTime() + duration);

          onEventMove?.(eventData.eventId, newStartAt, newEndAt);
        } catch {
          // Invalid JSON data
        }
      },
      [columns, columnWidth, view, onEventMove]
    );

    return (
      <div
        ref={ref}
        className={cn(
          "relative",
          isOver && "bg-primary/10",
          className
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {children}
      </div>
    );
  }
);

DroppableRow.displayName = "ResourceTimeline.DroppableRow";
