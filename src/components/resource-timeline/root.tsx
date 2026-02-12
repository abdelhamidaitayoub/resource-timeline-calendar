"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { ResourceTimelineProvider } from "./context";
import type { ResourceTimelineRootProps } from "./types";

export const Root = forwardRef<HTMLDivElement, ResourceTimelineRootProps>(
  (
    {
      children,
      defaultView = "month",
      defaultDate,
      resources,
      resourceGroups = [],
      events,
      onRangeSelect,
      onEventClick,
      onEventMove,
      onEventResize,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <ResourceTimelineProvider
        defaultView={defaultView}
        defaultDate={defaultDate}
        resources={resources}
        resourceGroups={resourceGroups}
        events={events}
        onRangeSelect={onRangeSelect}
        onEventClick={onEventClick}
        onEventMove={onEventMove}
        onEventResize={onEventResize}
      >
        <div
          ref={ref}
          className={cn(
            "resource-timeline flex flex-col overflow-hidden rounded-lg border",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </ResourceTimelineProvider>
    );
  }
);

Root.displayName = "ResourceTimeline.Root";

