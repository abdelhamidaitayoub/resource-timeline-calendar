"use client";

import { forwardRef, useCallback } from "react";
import { ChevronDown, ChevronRight, Car, Truck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { useResourceTimeline } from "./context";
import type {
  ResourceTimelineSidebarProps,
  ResourceTimelineSidebarGroupProps,
  ResourceTimelineSidebarItemProps,
} from "./types";

// Icon mapping for different vehicle categories
const getCategoryIcon = (categoryName: string) => {
  const name = categoryName.toLowerCase();
  if (name.includes("luxe") || name.includes("premium")) {
    return Sparkles;
  }
  if (name.includes("utilitaire") || name.includes("utility")) {
    return Truck;
  }
  if (name.includes("suv")) {
    return Car;
  }
  return Car;
};

// Sidebar container
export const Sidebar = forwardRef<HTMLDivElement, ResourceTimelineSidebarProps>(
  ({ children, className, ...props }, ref) => {
    const { sidebarWidth } = useResourceTimeline();

    return (
      <div
        ref={ref}
        data-slot="resource-sidebar"
        className={cn(
          "resource-timeline-sidebar flex flex-col flex-shrink-0 border-r bg-background",
          className
        )}
        style={{ width: sidebarWidth }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Sidebar.displayName = "ResourceTimeline.Sidebar";

// Sidebar group for categorizing resources - with collapsible support synced with grid
export const SidebarGroup = forwardRef<
  HTMLDivElement,
  ResourceTimelineSidebarGroupProps & { defaultOpen?: boolean }
>(({ children, group, className, ...props }, ref) => {
  const { rowHeight, resources, isGroupCollapsed, toggleGroupCollapse } = useResourceTimeline();
  
  // Use context state for collapse (synced with grid)
  const isOpen = !isGroupCollapsed(group.id);

  // Count resources in this group
  const resourceCount = resources.filter((r) => r.groupId === group.id).length;

  // Get the appropriate icon for this category
  const CategoryIcon = getCategoryIcon(group.name);

  const handleToggle = useCallback(() => {
    toggleGroupCollapse(group.id);
  }, [toggleGroupCollapse, group.id]);

  return (
    <Collapsible open={isOpen}>
      <div ref={ref} className={cn("", className)} {...props}>
        {/* Group header - clickable to collapse */}
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full cursor-pointer items-center gap-2 bg-muted/50 px-3 py-2 text-left transition-colors hover:bg-muted/70"
            style={{ height: rowHeight }}
            onClick={handleToggle}
          >
            <span className="flex size-5 items-center justify-center rounded-md bg-primary/10 text-primary">
              {isOpen ? (
                <ChevronDown className="size-3.5" />
              ) : (
                <ChevronRight className="size-3.5" />
              )}
            </span>
            <CategoryIcon className="size-4 text-muted-foreground" />
            <span className="flex-1 truncate font-medium text-foreground text-sm">
              {group.name}
            </span>
            <Badge
              variant="secondary"
              className="ml-auto h-5 min-w-5 justify-center px-1.5 font-normal text-xs"
            >
              {resourceCount}
            </Badge>
          </button>
        </CollapsibleTrigger>
        {/* Group items - animated collapse */}
        <CollapsibleContent>
          <div>{children}</div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
});

SidebarGroup.displayName = "ResourceTimeline.SidebarGroup";

// Sidebar item for individual resources
export const SidebarItem = forwardRef<
  HTMLDivElement,
  ResourceTimelineSidebarItemProps
>(({ resource, children, className, ...props }, ref) => {
  const { rowHeight } = useResourceTimeline();

  return (
    <div
      ref={ref}
      data-resource-id={resource.id}
      data-disabled={resource.disabled || undefined}
      className={cn(
        "group flex items-center gap-3 border-b border-border/50 px-3 text-sm transition-colors last:border-b-0",
        !resource.disabled && "cursor-pointer hover:bg-accent/50",
        resource.disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      style={{ height: rowHeight }}
      {...props}
    >
      {children ?? (
        <DefaultResourceItem resource={resource} />
      )}
    </div>
  );
});

SidebarItem.displayName = "ResourceTimeline.SidebarItem";

// Default resource item content with avatar and details
function DefaultResourceItem({ resource }: { resource: ResourceTimelineSidebarItemProps["resource"] }) {
  // Generate initials from vehicle name
  const initials = resource.name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Get license plate from meta
  const licensePlate = resource.meta?.licensePlate as string | undefined;

  return (
    <>
      {/* Vehicle avatar */}
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 font-medium text-primary text-xs ring-1 ring-primary/10">
        {initials}
      </div>
      {/* Vehicle details */}
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium text-foreground text-sm leading-tight">
          {resource.name}
        </div>
        {licensePlate && (
          <div className="truncate text-muted-foreground text-xs">
            {licensePlate}
          </div>
        )}
      </div>
      {/* Status indicator - shows on hover */}
      <div className="size-2 shrink-0 rounded-full bg-emerald-500 opacity-0 transition-opacity group-hover:opacity-100" />
    </>
  );
}
