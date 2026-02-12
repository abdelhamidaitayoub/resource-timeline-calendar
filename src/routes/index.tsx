import { createFileRoute } from "@tanstack/react-router";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import * as ResourceTimeline from "@/components/resource-timeline";
import { addDays, format } from "date-fns";
import { EyeIcon, LinkIcon, TrashIcon } from "lucide-react";
import { useMemo, useState } from "react";

// Extended event type for the showcase
type ScheduleEvent = ResourceTimeline.TimelineEvent & {
  assignee?: string;
  status?: "in-progress" | "completed" | "scheduled";
};

export const Route = createFileRoute("/")({
  component: TimelineShowcase,
});

// Resource groups (e.g., teams or departments)
const resourceGroups: ResourceTimeline.ResourceGroup[] = [
  { id: "team-design", name: "Design" },
  { id: "team-engineering", name: "Engineering" },
  { id: "team-marketing", name: "Marketing" },
  { id: "team-ops", name: "Operations" },
];

// Resources (people, rooms, or any allocatable item)
const resources: ResourceTimeline.Resource[] = [
  // Design
  { id: "res-1", name: "Alex", groupId: "team-design", meta: { role: "UI/UX" } },
  { id: "res-2", name: "Jordan", groupId: "team-design", meta: { role: "Visual" } },
  { id: "res-3", name: "Sam", groupId: "team-design", meta: { role: "Research" } },
  // Engineering
  { id: "res-4", name: "Taylor", groupId: "team-engineering", meta: { role: "Frontend" } },
  { id: "res-5", name: "Casey", groupId: "team-engineering", meta: { role: "Backend" } },
  { id: "res-6", name: "Morgan", groupId: "team-engineering", meta: { role: "DevOps" } },
  { id: "res-7", name: "Riley", groupId: "team-engineering", meta: { role: "Mobile" } },
  // Marketing
  { id: "res-8", name: "Quinn", groupId: "team-marketing", meta: { role: "Content" } },
  { id: "res-9", name: "Avery", groupId: "team-marketing", meta: { role: "Social" } },
  { id: "res-10", name: "Blake", groupId: "team-marketing", meta: { role: "Analytics" } },
  // Operations
  { id: "res-11", name: "Drew", groupId: "team-ops", meta: { role: "Support" } },
  { id: "res-12", name: "Finley", groupId: "team-ops", meta: { role: "Logistics" } },
];

const statusColors = {
  "in-progress": "#3B82F6",
  completed: "#10B981",
  scheduled: "#8B5CF6",
};

function generateEvents(): ScheduleEvent[] {
  const events: ScheduleEvent[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const taskTitles = [
    "Sprint planning",
    "Design review",
    "User research",
    "API integration",
    "Content audit",
    "A/B test setup",
    "Bug triage",
    "Onboarding session",
  ];

  const statuses: ("in-progress" | "completed" | "scheduled")[] = [
    "in-progress",
    "completed",
    "scheduled",
  ];

  for (const [index, resource] of resources.entries()) {
    const numEvents = 2 + (index % 2);

    for (let i = 0; i < numEvents; i++) {
      const daysOffset = i * 12 + index * 2;
      const startDate = addDays(today, daysOffset);
      const duration = 2 + (i % 4);
      const endDate = addDays(startDate, duration);
      const title = taskTitles[(index * numEvents + i) % taskTitles.length] ?? "Task";
      const status = statuses[i % 3] ?? "scheduled";

      events.push({
        id: `evt-${resource.id}-${i}`,
        resourceId: resource.id,
        title,
        startAt: startDate,
        endAt: endDate,
        color: statusColors[status],
        assignee: resource.name,
        status,
      });
    }
  }

  return events;
}

function TimelineShowcase() {
  const [events, setEvents] = useState<ScheduleEvent[]>(generateEvents);

  const resourcesByGroup = useMemo(() => {
    const grouped = new Map<string, ResourceTimeline.Resource[]>();
    for (const group of resourceGroups) {
      grouped.set(
        group.id,
        resources.filter((r) => r.groupId === group.id)
      );
    }
    return grouped;
  }, []);

  const getEventsForResource = (resourceId: string) =>
    events.filter((e) => e.resourceId === resourceId);

  const handleView = (id: string) => {
    const evt = events.find((e) => e.id === id);
    console.log("View event:", evt);
  };

  const handleCopyLink = (id: string) => {
    const link = `${window.location.origin}/events/${id}`;
    navigator.clipboard.writeText(link);
  };

  const handleRemove = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleEventClick = (event: ResourceTimeline.TimelineEvent) => {
    handleView(event.id);
  };

  const handleEventMove = (eventId: string, startAt: Date, endAt: Date) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId ? { ...e, startAt, endAt } : e
      )
    );
  };

  const handleRangeSelect = (range: ResourceTimeline.SelectionRange) => {
    const resource = resources.find((r) => r.id === range.resourceId);
    const message = `Create new event\nResource: ${resource?.name ?? "Unknown"}\nFrom: ${format(range.startAt, "PP")}\nTo: ${format(range.endAt, "PP")}`;
    alert(message);
  };

  return (
    <div className="flex h-dvh flex-col">
      <header className="border-b px-6 py-4">
        <h1 className="font-bold text-2xl tracking-tight">
          Resource Timeline — Showcase
        </h1>
        <p className="text-muted-foreground text-sm">
          A general-purpose timeline for scheduling resources. Drag events to move, drag the grid to
          select a range, right-click events for actions.
        </p>
      </header>

      <div className="min-h-0 flex-1 p-6">
        <ResourceTimeline.Root
          className="h-full min-h-[500px]"
          defaultView="3months"
          events={events}
          onEventClick={handleEventClick}
          onEventMove={handleEventMove}
          onRangeSelect={handleRangeSelect}
          resourceGroups={resourceGroups}
          resources={resources}
          highlightWeekends
        >
          <ResourceTimeline.Header>
            <div className="flex items-center gap-3">
              <ResourceTimeline.TodayButton />
              <ResourceTimeline.DateRange />
            </div>
            <div className="flex items-center gap-4">
              <ResourceTimeline.HorizontalNavigation />
              <ResourceTimeline.ViewTabs />
            </div>
          </ResourceTimeline.Header>

          <ResourceTimeline.TimelineHeaderRow />

          <ResourceTimeline.Body>
            <ResourceTimeline.Sidebar>
              {resourceGroups.map((group) => (
                <ResourceTimeline.SidebarGroup group={group} key={group.id}>
                  {resourcesByGroup.get(group.id)?.map((resource) => (
                    <ResourceTimeline.SidebarItem
                      key={resource.id}
                      resource={resource}
                    />
                  ))}
                </ResourceTimeline.SidebarGroup>
              ))}
            </ResourceTimeline.Sidebar>

            <ResourceTimeline.Grid>
              {resourceGroups.map((group) => (
                <div key={group.id}>
                  <ResourceTimeline.GridGroupRow groupId={group.id} />

                  {resourcesByGroup.get(group.id)?.map((resource) => (
                    <ResourceTimeline.GridRow
                      groupId={group.id}
                      key={resource.id}
                      resourceId={resource.id}
                    >
                      {getEventsForResource(resource.id).map((event) => (
                        <ContextMenu key={event.id}>
                          <ContextMenuTrigger asChild>
                            <div>
                              <ResourceTimeline.Event event={event}>
                                <div className="flex items-center gap-1.5 text-white">
                                  <span className="truncate font-medium text-xs">
                                    {event.title}
                                  </span>
                                </div>
                              </ResourceTimeline.Event>
                            </div>
                          </ContextMenuTrigger>
                          <ContextMenuContent>
                            <ContextMenuItem
                              className="flex items-center gap-2"
                              onClick={() => handleView(event.id)}
                            >
                              <EyeIcon
                                className="text-muted-foreground"
                                size={16}
                              />
                              View details
                            </ContextMenuItem>
                            <ContextMenuItem
                              className="flex items-center gap-2"
                              onClick={() => handleCopyLink(event.id)}
                            >
                              <LinkIcon
                                className="text-muted-foreground"
                                size={16}
                              />
                              Copy link
                            </ContextMenuItem>
                            <ContextMenuItem
                              className="flex items-center gap-2 text-destructive"
                              onClick={() => handleRemove(event.id)}
                            >
                              <TrashIcon size={16} />
                              Remove
                            </ContextMenuItem>
                          </ContextMenuContent>
                        </ContextMenu>
                      ))}
                    </ResourceTimeline.GridRow>
                  ))}
                </div>
              ))}

              <ResourceTimeline.TodayLine />
              <ResourceTimeline.SelectionArea />
            </ResourceTimeline.Grid>
          </ResourceTimeline.Body>
        </ResourceTimeline.Root>
      </div>
    </div>
  );
}
