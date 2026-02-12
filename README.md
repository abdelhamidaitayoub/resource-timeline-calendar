# Resource Timeline Calendar

A **resource view calendar** component for scheduling and visualizing events across resources over time. Resources (people, rooms, vehicles, equipment, etc.) are shown as rows, with a time grid as columns. Events are displayed as blocks on the timeline.

## What is a Resource View Calendar?

In a resource view calendar:

- **Resources** → Each row represents one allocatable entity (e.g. team member, room, vehicle).
- **Time** → Columns represent units of time (hours or days depending on zoom).
- **Events** → Blocks spanning a resource row and a time range (e.g. bookings, reservations, tasks).

This layout answers questions like: *“What is Alex working on next week?”* or *“When is Room A free?”*

## Features

- **Multiple views**: Day, week, month, 3 months
- **Resource groups**: Group resources (e.g. by team) with collapsible rows
- **Drag to move**: Move events to reschedule
- **Range selection**: Click and drag on the grid to select a time range and create new events
- **Today line**: Visual indicator for the current date
- **Weekend highlighting**: Optional styling for Saturday/Sunday cells
- **Event callbacks**: `onEventClick`, `onEventMove`, `onEventResize`, `onRangeSelect`
- **Customizable**: Built with React, TypeScript, and Tailwind CSS

## Tech Stack

- [TanStack Start](https://tanstack.com/start) + React 19
- [shadcn/ui](https://ui.shadcn.com/)
- [date-fns](https://date-fns.org/)
- TypeScript

## Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the showcase.

## Basic Usage

```tsx
import * as ResourceTimeline from "@/components/resource-timeline";

<ResourceTimeline.Root
  resources={resources}
  resourceGroups={resourceGroups}
  events={events}
  defaultView="month"
  onRangeSelect={(range) => console.log("Create event:", range)}
  onEventClick={(event) => console.log("Event clicked:", event)}
  onEventMove={(eventId, startAt, endAt) => console.log("Event moved:", eventId)}
>
  <ResourceTimeline.Header>
    <ResourceTimeline.TodayButton />
    <ResourceTimeline.DateRange />
    <ResourceTimeline.HorizontalNavigation />
    <ResourceTimeline.ViewTabs />
  </ResourceTimeline.Header>

  <ResourceTimeline.TimelineHeaderRow />

  <ResourceTimeline.Body>
    <ResourceTimeline.Sidebar>
      {resourceGroups.map((group) => (
        <ResourceTimeline.SidebarGroup key={group.id} group={group}>
          {resources.filter(r => r.groupId === group.id).map((resource) => (
            <ResourceTimeline.SidebarItem key={resource.id} resource={resource} />
          ))}
        </ResourceTimeline.SidebarGroup>
      ))}
    </ResourceTimeline.Sidebar>

    <ResourceTimeline.Grid>
      {resourceGroups.map((group) => (
        <div key={group.id}>
          <ResourceTimeline.GridGroupRow groupId={group.id} />
          {resources.filter(r => r.groupId === group.id).map((resource) => (
            <ResourceTimeline.GridRow key={resource.id} resourceId={resource.id} groupId={group.id}>
              {events.filter(e => e.resourceId === resource.id).map((event) => (
                <ResourceTimeline.Event key={event.id} event={event}>
                  {event.title}
                </ResourceTimeline.Event>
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
```

## Data Types

| Type | Description |
|------|-------------|
| `Resource` | `{ id, name, groupId?, meta? }` — Row in the timeline |
| `ResourceGroup` | `{ id, name }` — Group for organizing resources |
| `TimelineEvent` | `{ id, resourceId, startAt, endAt, title, color? }` — Event block |

## License

Private — see repository settings.
