import type { ReactNode } from "react";

// View modes for the timeline
export type TTimelineView = "day" | "week" | "month" | "3months";

// Resource represents a row in the timeline (e.g., a vehicle)
export interface Resource {
  id: string;
  name: string;
  groupId?: string;
  meta?: Record<string, unknown>;
  disabled?: boolean; // Mark resource as non-selectable
}

// Resource group for organizing resources (e.g., vehicle categories)
export interface ResourceGroup {
  id: string;
  name: string;
}

// Timeline event (booking, reservation, etc.)
export interface TimelineEvent {
  id: string;
  resourceId: string;
  startAt: Date;
  endAt: Date;
  title: string;
  color?: string;
  meta?: Record<string, unknown>;
}

// Selection range from user interaction
export interface SelectionRange {
  resourceId: string;
  startAt: Date;
  endAt: Date;
}

// Column configuration for the grid
export interface TimelineColumn {
  date: Date;
  label: string;
  subLabel?: string;
  isToday?: boolean;
  isWeekend?: boolean;
}

// Timeline context state
export interface TimelineContextState {
  // View configuration
  view: TTimelineView;
  setView: (view: TTimelineView) => void;
  
  // Date navigation
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  goToToday: () => void;
  goToPrevious: () => void;
  goToNext: () => void;
  
  // Date range display
  dateRangeStart: Date;
  dateRangeEnd: Date;
  
  // Resources and events
  resources: Resource[];
  resourceGroups: ResourceGroup[];
  events: TimelineEvent[];
  
  // Selection
  selection: SelectionRange | null;
  setSelection: (selection: SelectionRange | null) => void;
  isSelecting: boolean;
  setIsSelecting: (isSelecting: boolean) => void;
  
  // Grid configuration
  columns: TimelineColumn[];
  columnWidth: number;
  rowHeight: number;
  sidebarWidth: number;
  highlightWeekends: boolean;
  setGridContainerWidth: (width: number) => void;
  
  // Collapsed groups (for syncing sidebar and grid)
  collapsedGroups: Set<string>;
  toggleGroupCollapse: (groupId: string) => void;
  isGroupCollapsed: (groupId: string) => boolean;
  
  // Callbacks
  onRangeSelect?: (range: SelectionRange) => void;
  onEventClick?: (event: TimelineEvent) => void;
  onEventMove?: (eventId: string, startAt: Date, endAt: Date) => void;
  onEventResize?: (eventId: string, startAt: Date, endAt: Date) => void;
  
  // Refs
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

// Props for Root component
export interface ResourceTimelineRootProps {
  children: ReactNode;
  defaultView?: TTimelineView;
  defaultDate?: Date;
  resources: Resource[];
  resourceGroups?: ResourceGroup[];
  events: TimelineEvent[];
  highlightWeekends?: boolean; // Show different styling for Sat/Sun cells (default: false)
  onRangeSelect?: (range: SelectionRange) => void;
  onEventClick?: (event: TimelineEvent) => void;
  onEventMove?: (eventId: string, startAt: Date, endAt: Date) => void;
  onEventResize?: (eventId: string, startAt: Date, endAt: Date) => void;
  className?: string;
}

// Props for Header component
export interface ResourceTimelineHeaderProps {
  children?: ReactNode;
  className?: string;
}

// Props for Navigation component
export interface ResourceTimelineNavigationProps {
  className?: string;
}

// Props for ViewTabs component
export interface ResourceTimelineViewTabsProps {
  className?: string;
}

// Props for DateRange display component
export interface ResourceTimelineDateRangeProps {
  className?: string;
}

// Props for TodayButton component
export interface ResourceTimelineTodayButtonProps {
  className?: string;
  label?: string;
}

// Props for Body component
export interface ResourceTimelineBodyProps {
  children?: ReactNode;
  className?: string;
}

// Props for Sidebar component
export interface ResourceTimelineSidebarProps {
  children?: ReactNode;
  className?: string;
}

// Props for SidebarGroup component
export interface ResourceTimelineSidebarGroupProps {
  children?: ReactNode;
  group: ResourceGroup;
  className?: string;
}

// Props for SidebarItem component
export interface ResourceTimelineSidebarItemProps {
  resource: Resource;
  className?: string;
  children?: ReactNode;
}

// Props for Grid component
export interface ResourceTimelineGridProps {
  children?: ReactNode;
  className?: string;
}

// Props for GridHeader component
export interface ResourceTimelineGridHeaderProps {
  className?: string;
}

// Props for GridRow component
export interface ResourceTimelineGridRowProps {
  resourceId: string;
  groupId?: string;
  disabled?: boolean; // Mark row as non-selectable with visual feedback
  children?: ReactNode;
  className?: string;
}

// Props for GridGroupRow component
export interface ResourceTimelineGridGroupRowProps {
  groupId: string;
  className?: string;
}

// Props for Event component
export interface ResourceTimelineEventProps {
  event: TimelineEvent;
  children?: ReactNode;
  className?: string;
}

// Props for TodayLine component
export interface ResourceTimelineTodayLineProps {
  className?: string;
}

// Props for SelectionArea component
export interface ResourceTimelineSelectionAreaProps {
  className?: string;
}

