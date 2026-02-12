"use client";

import { forwardRef, useCallback, useRef, useState, useEffect, useMemo } from "react";
import { addDays, addHours, startOfDay, format } from "date-fns";
import { fr } from "date-fns/locale";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useResourceTimeline } from "./context";
import type { ResourceTimelineSelectionAreaProps } from "./types";

interface SelectionState {
  resourceId: string;
  startColumnIndex: number;
  endColumnIndex: number;
  startX: number;
  currentX: number;
}

export const SelectionArea = forwardRef<
  HTMLDivElement,
  ResourceTimelineSelectionAreaProps
>(({ className, ...props }, ref) => {
  const {
    columns,
    columnWidth,
    rowHeight,
    view,
    selection,
    setSelection,
    isSelecting,
    setIsSelecting,
    onRangeSelect,
    resources,
    resourceGroups,
    isGroupCollapsed,
  } = useResourceTimeline();

  const containerRef = useRef<HTMLDivElement>(null);
  const [selectionState, setSelectionState] = useState<SelectionState | null>(null);
  const [showAddButton, setShowAddButton] = useState(false);

  // Get column index from X position
  const getColumnIndex = useCallback(
    (x: number) => {
      return Math.max(0, Math.min(Math.floor(x / columnWidth), columns.length - 1));
    },
    [columnWidth, columns.length]
  );

  // Get resource ID from Y position
  const getResourceId = useCallback(
    (y: number): string | null => {
      let currentY = 0;
      
      console.log('🔍 getResourceId called with y:', y, 'rowHeight:', rowHeight, 'groupCount:', resourceGroups.length);

      if (resourceGroups.length > 0) {
        for (const group of resourceGroups) {
          // Group header - clicking on header should not select anything
          if (y >= currentY && y < currentY + rowHeight) {
            console.log(`  ⛔ Clicked on group header ${group.id}`);
            return null;
          }
          currentY += rowHeight;
          console.log(`  Group ${group.id}: header ends at ${currentY}`);

          // Skip resources if group is collapsed - they're not visible
          if (isGroupCollapsed(group.id)) {
            console.log(`  Group ${group.id} is collapsed, skipping resources`);
            continue;
          }

          // Resources in this group
          const groupResources = resources.filter((r) => r.groupId === group.id);
          for (const resource of groupResources) {
            console.log(`    Resource ${resource.id}: y range [${currentY}, ${currentY + rowHeight})`);
            if (y >= currentY && y < currentY + rowHeight) {
              // Skip disabled resources
              if (resource.disabled) {
                console.log(`    ⛔ Resource ${resource.id} is disabled`);
                return null;
              }
              console.log(`    ✅ Match found: ${resource.id}`);
              return resource.id;
            }
            currentY += rowHeight;
          }
        }
      } else {
        // No groups, just iterate resources
        for (const resource of resources) {
          if (y >= currentY && y < currentY + rowHeight) {
            // Skip disabled resources
            if (resource.disabled) return null;
            return resource.id;
          }
          currentY += rowHeight;
        }
      }

      console.log('❌ No resource found, final currentY:', currentY);
      return null;
    },
    [resources, resourceGroups, rowHeight, isGroupCollapsed]
  );

  // Convert column index to date
  const columnIndexToDate = useCallback(
    (index: number) => {
      const clampedIndex = Math.max(0, Math.min(index, columns.length - 1));
      return columns[clampedIndex]?.date ?? new Date();
    },
    [columns]
  );

  // Find the Y position of the selected resource
  const getResourceY = useCallback(
    (resourceId: string): number => {
      let currentY = 0;

      if (resourceGroups.length > 0) {
        for (const group of resourceGroups) {
          currentY += rowHeight; // Group header

          // Skip resources if group is collapsed
          if (isGroupCollapsed(group.id)) {
            continue;
          }

          const groupResources = resources.filter((r) => r.groupId === group.id);
          for (const resource of groupResources) {
            if (resource.id === resourceId) {
              return currentY;
            }
            currentY += rowHeight;
          }
        }
      } else {
        for (const resource of resources) {
          if (resource.id === resourceId) {
            return currentY;
          }
          currentY += rowHeight;
        }
      }

      return 0;
    },
    [resources, resourceGroups, rowHeight, isGroupCollapsed]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // Only respond to left-click (button 0), ignore right-click (button 2)
      if (e.button !== 0) {
        return;
      }
      
      console.log('🖱️ SelectionArea mousedown triggered');
      
      // If the add button is showing, don't start a new selection
      // Let the button's onClick handle it
      if (showAddButton && selectionState) {
        console.log('⏸️ Add button is showing, not starting new selection');
        return;
      }
      
      if (!containerRef.current || !onRangeSelect) {
        console.log('❌ Early return - containerRef:', !!containerRef.current, 'onRangeSelect:', !!onRangeSelect);
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      console.log('📍 Mouse position:', { x, y, clientX: e.clientX, clientY: e.clientY });

      const resourceId = getResourceId(y);
      console.log('🔍 Found resourceId:', resourceId);
      
      if (!resourceId) {
        console.log('❌ No resource found at y position');
        return;
      }

      const columnIndex = getColumnIndex(x);
      console.log('📊 Column index:', columnIndex);

      setSelectionState({
        resourceId,
        startColumnIndex: columnIndex,
        endColumnIndex: columnIndex,
        startX: x,
        currentX: x,
      });
      setIsSelecting(true);
      setShowAddButton(false);
    },
    [getResourceId, getColumnIndex, setIsSelecting, onRangeSelect, showAddButton, selectionState]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!selectionState || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const columnIndex = getColumnIndex(x);

      setSelectionState((prev) =>
        prev
          ? {
              ...prev,
              currentX: x,
              endColumnIndex: columnIndex,
            }
          : null
      );
    },
    [selectionState, getColumnIndex]
  );

  const handleMouseUp = useCallback(() => {
    console.log('🖱️ SelectionArea mouseup triggered', { selectionState });
    
    if (!selectionState) {
      console.log('❌ No selection state');
      return;
    }

    const minIndex = Math.min(selectionState.startColumnIndex, selectionState.endColumnIndex);
    const maxIndex = Math.max(selectionState.startColumnIndex, selectionState.endColumnIndex);

    const startDate = columnIndexToDate(minIndex);
    let endDate = columnIndexToDate(maxIndex);

    // For day view, add hours; otherwise add days
    if (view === "day") {
      endDate = addHours(endDate, 1);
    } else {
      endDate = addDays(endDate, 1);
    }

    const rangeSelection = {
      resourceId: selectionState.resourceId,
      startAt: startDate,
      endAt: endDate,
    };

    console.log('✅ Selection complete:', rangeSelection);
    setSelection(rangeSelection);
    setShowAddButton(true);
    setIsSelecting(false);
  }, [selectionState, columnIndexToDate, view, setSelection, setIsSelecting]);

  // Handle click on add button
  const handleAddClick = useCallback(() => {
    console.log('🆕 Add button clicked, selection:', selection);
    if (selection) {
      console.log('✅ Calling onRangeSelect with:', selection);
      onRangeSelect?.(selection);
    }
    setSelectionState(null);
    setSelection(null);
    setShowAddButton(false);
  }, [selection, onRangeSelect, setSelection]);

  // Clear selection when clicking outside
  const handleClickOutside = useCallback(() => {
    if (showAddButton && !isSelecting) {
      setSelectionState(null);
      setSelection(null);
      setShowAddButton(false);
    }
  }, [showAddButton, isSelecting, setSelection]);

  // Handle mouse up outside the component
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isSelecting) {
        handleMouseUp();
      }
    };

    document.addEventListener("mouseup", handleGlobalMouseUp);
    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, [isSelecting, handleMouseUp]);

  // Calculate selection rectangle
  const selectionRect = useMemo(() => {
    if (!selectionState) return null;

    const minIndex = Math.min(selectionState.startColumnIndex, selectionState.endColumnIndex);
    const maxIndex = Math.max(selectionState.startColumnIndex, selectionState.endColumnIndex);
    const left = minIndex * columnWidth;
    const width = (maxIndex - minIndex + 1) * columnWidth;

    return { left, width };
  }, [selectionState, columnWidth]);

  // Format selection dates for display
  const selectionLabel = useMemo(() => {
    if (!selectionState) return "";
    
    const minIndex = Math.min(selectionState.startColumnIndex, selectionState.endColumnIndex);
    const maxIndex = Math.max(selectionState.startColumnIndex, selectionState.endColumnIndex);
    const startDate = columnIndexToDate(minIndex);
    const endDate = columnIndexToDate(maxIndex);

    if (view === "day") {
      return `${format(startDate, "HH:mm")} - ${format(addHours(endDate, 1), "HH:mm")}`;
    }
    
    return `${format(startDate, "d MMM", { locale: fr })} - ${format(endDate, "d MMM", { locale: fr })}`;
  }, [selectionState, columnIndexToDate, view]);

  if (!onRangeSelect) return null;

  return (
    <div
      ref={containerRef}
      className={cn(
        "absolute inset-0",
        // Higher z-index when selecting or showing add button to be above events
        isSelecting || showAddButton ? "z-40" : "z-5",
        isSelecting ? "cursor-crosshair select-none" : "cursor-pointer",
        className
      )}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onClick={handleClickOutside}
      {...props}
    >
      {/* Selection highlight */}
      {selectionState && selectionRect && (
        <div
          className={cn(
            "absolute pointer-events-none transition-all",
            isSelecting
              ? "bg-primary/20 border-2 border-primary border-dashed"
              : "bg-primary/30 border-2 border-primary rounded-md"
          )}
          style={{
            left: selectionRect.left,
            width: selectionRect.width,
            top: getResourceY(selectionState.resourceId),
            height: rowHeight,
          }}
        >
          {/* Selection info overlay */}
          {!isSelecting && showAddButton && (
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-auto cursor-pointer hover:bg-primary/40 rounded-md transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                handleAddClick();
              }}
            >
              <div className="flex items-center gap-2 rounded-full bg-primary px-3 py-1.5 text-primary-foreground shadow-lg">
                <Plus className="h-4 w-4" />
                <span className="font-medium text-xs">{selectionLabel}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

SelectionArea.displayName = "ResourceTimeline.SelectionArea";
