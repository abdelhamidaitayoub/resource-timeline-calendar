"use client";

// Export types
export type {
  TTimelineView,
  Resource,
  ResourceGroup,
  TimelineEvent,
  SelectionRange,
  TimelineColumn,
  TimelineContextState,
  ResourceTimelineRootProps,
  ResourceTimelineHeaderProps,
  ResourceTimelineNavigationProps,
  ResourceTimelineViewTabsProps,
  ResourceTimelineDateRangeProps,
  ResourceTimelineTodayButtonProps,
  ResourceTimelineBodyProps,
  ResourceTimelineSidebarProps,
  ResourceTimelineSidebarGroupProps,
  ResourceTimelineSidebarItemProps,
  ResourceTimelineGridProps,
  ResourceTimelineGridHeaderProps,
  ResourceTimelineGridRowProps,
  ResourceTimelineEventProps,
  ResourceTimelineTodayLineProps,
  ResourceTimelineSelectionAreaProps,
} from "./types";

// Export context hook
export { useResourceTimeline, ResourceTimelineProvider } from "./context";

// Export components
export { Root } from "./root";
export { Header, Navigation, ViewTabs, DateRange, TodayButton, HorizontalNavigation } from "./header";
export { Sidebar, SidebarGroup, SidebarItem } from "./sidebar";
export { Body, Grid, GridHeader, GridRow, GridGroupRow } from "./grid";
export { Event, DroppableRow } from "./event";
export { SelectionArea } from "./selection";
export { TodayLine } from "./today-line";
export { TimelineHeaderRow } from "./header-row";
