declare module 'react-big-calendar' {
  import * as React from 'react';

  export interface CalendarProps<TEvent = unknown> {
    localizer: unknown;
    culture?: string;
    messages?: Record<string, string>;
    events: TEvent[];

    defaultView?: string;
    views?: string[];
    selectable?: boolean;

    onSelectSlot?: (slotInfo: { start: Date; end?: Date }) => void;
    onSelectEvent?: (event: { resource: TEvent }) => void;

    eventPropGetter?: (eventArg: { event: TEvent }) => {
      style?: React.CSSProperties;
    };

    style?: React.CSSProperties;
  }

  export const Calendar: React.ComponentType<CalendarProps>;
  export const dateFnsLocalizer: (config: unknown) => unknown;
}
